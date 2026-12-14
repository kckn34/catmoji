const inks=['#ffffff','#22202a','#ff91bf','#ffdb58','#a5ffcc','#7fcbff','#c3a4ff'];
const maxBytes=12_000_000, maxPixels=25_000_000, maxFavorites=64, maxPhotos=10;
let deferredFavorites=[];

// Check the encoded dimensions before handing a local file to the browser decoder.
function dimensions(bytes,type){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const tag=(start,length=4)=>String.fromCharCode(...bytes.subarray(start,start+length));
 if(type==='image/png' && v.getUint32(0)===0x89504e47 && v.getUint32(4)===0x0d0a1a0a && tag(12)==='IHDR'){
  for(let i=8;i+12<=bytes.length;i+=12+v.getUint32(i)){
   if(tag(i+4)==='acTL')return;
   if(tag(i+4)==='IDAT')return [v.getUint32(16),v.getUint32(20)];
  }
 }
 if(type==='image/jpeg' && v.getUint16(0)===0xffd8){
  for(let i=2;i+9<bytes.length;){
   if(bytes[i++]!==255)return;
   while(bytes[i]===255)i++;
   const marker=bytes[i++],length=v.getUint16(i);
   if(length<2 || marker===0xda || marker===0xd9)return;
   if([0xc0,0xc1,0xc2].includes(marker))return [v.getUint16(i+5),v.getUint16(i+3)];
   i+=length;
  }
 }
 if(type==='image/webp' && tag(0)==='RIFF' && tag(8)==='WEBP'){
  const chunk=tag(12);
  if(chunk==='VP8X' && !(bytes[20]&2))return [1+(v.getUint32(24,true)&0xffffff),1+(v.getUint32(27,true)&0xffffff)];
  if(chunk==='VP8 ')return [v.getUint16(26,true)&16383,v.getUint16(28,true)&16383];
  if(chunk==='VP8L' && bytes[20]===47){
   const bits=v.getUint32(21,true);
   return [1+(bits&16383),1+((bits>>>14)&16383)];
  }
 }
}
function checkImage(bytes,type){
 const [w,h]=dimensions(bytes,type)||[];
 if(!w||!h||w*h>maxPixels||Math.max(w,h)>16384)throw Error('Invalid image');
 return [w,h];
}

// Store club IDs so that a replaced kit never silently changes a saved team's identity.
function storedFavorite(s){
 return {...s,pet:s.pet.map(p=>({...p,club:clothes[p.shirt][3]||0}))};
}
function favoriteRecord(s){
 const index=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
 if(!s||!index(s.mode,3)||!index(s.bg,backgrounds.length)||!Array.isArray(s.pet)||s.pet.length!==2)return;
 const clean=initial();
 for(const [i,p] of s.pet.entries()){
  if(!p)return;
  for(const [field,values] of Object.entries({shirt:clothes,tint:hairColors,...accessories})){
   if(!index(p[field],values.length))return;
   clean.pet[i][field]=p[field];
  }
  if(p.club!==undefined){
   if(p.club!==0||clothes[p.shirt][3]){
    const kit=clothes.findIndex(item=>item[3]&&item[3]===p.club);
    clean.pet[i].shirt=kit<0?0:kit;
   }
  }else if(p.shirt===11)clean.pet[i].shirt=0; // Retired kit in pre-ID favorites.
  clean.pet[i].normal=p.normal===true;
 }
 clean.mode=s.mode;
 clean.family=s.family===true;
 clean.bg=s.bg;
 if(typeof s.color==='string'&&/^#[a-f0-9]{6}$/i.test(s.color))clean.color=s.color;
 if(typeof s.text==='string')clean.text=s.text.slice(0,42);
 if(inks.includes(s.ink))clean.ink=s.ink;
 clean.position=s.position===0?0:1;
 if(s.bg===7){
  if(typeof s.photo!=='string'||s.photo.length>2_000_000||!s.photo.startsWith('data:image/jpeg;base64,'))return;
  clean.photo=s.photo;
 }
 return clean;
}

async function restoreFavorites(){
 let records;
 try{records=JSON.parse(localStorage.getItem(key)||'[]')}catch{return}
 if(!Array.isArray(records))return;
 const photos=new Set();
 for(const record of records){
  const f=favoriteRecord(record);
  if(!f)continue;
  // Preserve older saved designs beyond the display budget on subsequent writes.
  if(favorites.length>=maxFavorites){deferredFavorites.push(f);continue}
  if(f.photo&&!photos.has(f.photo)){
   if(photos.size>=maxPhotos){deferredFavorites.push(f);continue}
   try{
    const bytes=Uint8Array.from(atob(f.photo.slice(23)),c=>c.charCodeAt(0));
    const [w,h]=checkImage(bytes,'image/jpeg');
    if(w!==960||h!==960)continue;
    const img=new Image();img.src=f.photo;await img.decode();
    if(img.naturalWidth!==960||img.naturalHeight!==960)continue;
    images[f.photo]=img;photos.add(f.photo);
   }catch{continue}
  }
  favorites.push(f);
 }
 if(deferredFavorites.length)notify('Daha fazla favori için birini kaldırıp sayfayı yenile.');
 else if(favorites.length!==records.length)notify('Bazı favoriler açılamadı. Geçerli olanları yükledik.');
}

// Keep a bounded number of decoded backgrounds even across long editing sessions.
function prunePhotos(){
 const recent=new Set();
 for(const entry of [...past].reverse().concat(future)){
  if(entry.photo)recent.add(entry.photo);
  if(recent.size===6)break;
 }
 const keep=new Set([state.photo,...favorites.map(s=>s.photo),...recent]);
 for(const id of Object.keys(images)){
  if(id.startsWith('data:')&&!keep.has(id))delete images[id];
 }
 past=past.filter(s=>!s.photo||images[s.photo]);
 future=future.filter(s=>!s.photo||images[s.photo]);
}
