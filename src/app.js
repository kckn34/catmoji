const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)],key='catmoji-favs-1';
art.hair='<path fill="#eaa168" d="M2 18C1 11 2 2 12 2c9 0 11 10 10 16l-6 3q2-6-1-12-2 4-8 4l1 8Z"/><path d="M7 13q-2-4 3-7" stroke-width="1.5"/>';
const tabs=[['shirt','Kıyafet'],['hat','Aksesuar'],['hair','Saç'],['land','Arka plan'],['type','Yazı']];
const blank=()=>({shirt:0,hat:0,glasses:0,hair:0,tint:0,food:0,normal:false});
const initial=()=>({mode:2,pet:[blank(),blank()],family:false,bg:0,color:'#ffd0df',photo:'',text:'',ink:'#ffffff',position:1});
let state=initial(),past=[],future=[],favorites=[],tab=0,who=0,part='hat',filter=0,page=0,total=1,ready=false;
let toastTimer;
const encode=JSON.stringify,clone=s=>({...s,pet:s.pet.map(p=>({...p}))});
const same=(a,b)=>a.photo===b.photo&&encode({...a,photo:''})===encode({...b,photo:''});
const savedDesign=s=>({...s,photo:s.bg===7?s.photo:''});
const match=s=>favorites.findIndex(f=>same(f,savedDesign(s)));
const selected=active=>`aria-pressed="${!!active}"`;
const checked='<span class="tick">'+icon('check')+'</span>';
function notify(text){
 $('#toast').textContent=text;$('#toast').classList.add('show');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3000)
}
function commit(change,redraw=true){
 const next=clone(state);change(next);
 if(!same(next,state)){
  past.push(state);if(past.length>60)past.shift();future=[];state=next;
  prunePhotos();
 }
 refresh(redraw);
}
function go(back){
 const src=back?past:future,dst=back?future:past;
 if(!src.length)return;
 dst.push(state);state=src.pop();page=0;refresh()
}
function updatePreview(){
 draw($('#preview'),state);
 const mini=$('#miniPreview canvas').getContext('2d');
 mini.clearRect(0,0,280,280);mini.drawImage($('#preview'),0,0,280,280);
 $('#undo').disabled=!past.length;$('#redo').disabled=!future.length;
 const liked=match(state)>=0;
 $('#like').setAttribute('aria-pressed',liked);
 $('#like').title=liked?'Favorilerden çıkar':'Favorilere ekle';
 $('#like').setAttribute('aria-label',$('#like').title);
 $('#count').textContent=favorites.length;$('#count').hidden=!favorites.length;
}
function miniPreview(){
 const stage=$('#stage').getBoundingClientRect(),button=$('#miniPreview');
 button.hidden=innerWidth>900||stage.top>-.33*stage.height;
 $('#stage').classList.toggle('cropped',!button.hidden);
 if(!button.hidden){
  const room=$('.tools').getBoundingClientRect().top;
  button.style.width=Math.min(148,innerWidth*.39,Math.max(72,room-26))+'px';
  button.classList.toggle('compact',room<98);
 }
}
window.addEventListener('scroll',miniPreview,{passive:true});
window.addEventListener('resize',miniPreview);
function refresh(redraw=true){
 if(state.mode!==2)who=state.mode;
 updatePreview();if(!redraw)return;
 const focused=document.activeElement;
 const focusKey=focused.matches('#options button,#tabs button,#characters button')?[focused.dataset.act,focused.dataset.val]:null;
 $('#characters').innerHTML=cats.map((name,i)=>`<button data-act="mode" data-val="${i}" ${selected(state.mode===i)}><canvas width="140" height="140"></canvas>${name}</button>`).join('');
 all('#characters canvas').forEach(face);
 $('#tabs').innerHTML=tabs.map(([sym,title],i)=>`<button data-act="tab" data-val="${i}" ${selected(tab===i)}>${icon(sym)}${title}</button>`).join('');
 const box=$('#options');
 if(tab===4){
  box.innerHTML=`<label for="caption">Sticker yazısı</label><input id="caption" placeholder="Bir şeyler yaz…" maxlength="42">
   <strong>Yazı rengi</strong>${swatches('ink',inks,['Beyaz','Siyah','Pembe','Sarı','Yeşil','Mavi','Mor'],state.ink)}
   <strong>Konum</strong>${segment('position',['Üstte','Altta'],state.position)}`;
  $('#caption').value=state.text;
  $('#caption').oninput=e=>commit(s=>s.text=e.target.value.slice(0,42),false);
 }else if(tab===2&&state.mode===0){
  box.innerHTML=`<div class="empty"><canvas width="180" height="180"></canvas><strong>Saç modelleri Angela’ya özel.</strong><button class="press pink" data-act="mode" data-val="1">Angela’ya geç</button></div>`;face($('.empty canvas'),1)
 }else{
  const kind=['shirt',part,'hair','bg'][tab];
  const names=kind==='shirt'?clothes.map(k=>k[0]):kind==='bg'?backgrounds:accessories[kind];
  let ids=names.map((_,i)=>i);
  // Keep saved IDs stable while showing the two acetate finishes together.
  if(kind==='glasses')ids.splice(2,0,...ids.splice(8,1));
  if(tab===0&&filter)ids=ids.filter(i=>Boolean(clothes[i][3])===(filter===1));
  const perPage=kind==='glasses'?9:8;
  total=Math.ceil(ids.length/perPage);page=Math.min(page,total-1);
  const active=kind==='bg'?state.bg:state.pet[kind==='hair'?1:who][kind];
  let row='';
  if(tab<2){
   row=state.mode===2?segment('who',cats.slice(0,2),who):`<strong>${cats[who]}</strong>`;
   if(tab===0)row+=`<label class="build" title="${cats[who]} için vücut tipi"><select id="build" aria-label="${cats[who]} vücut tipi"><option>Göbekli</option><option ${state.pet[who].normal?'selected':''}>Normal</option></select>${icon('down')}</label>`;
   row+=tab===0?dropdown(['Tümü','Formalar','Tişörtler'],filter):dropdown(['Şapkalar','Gözlükler','Yiyecekler'],['hat','glasses','food'].indexOf(part));
  }
  if(tab===2)row='<strong>Angela’nın saçı</strong>';
  if(tab===3)row='<strong>Arka plan seç</strong>';
  box.innerHTML=`<div class="pick">${row}</div><div class="grid ${kind}">`+
    ids.slice(page*perPage,(page+1)*perPage).map(i=>`<button class="tile" ${selected(i===active)} data-act="item" data-val="${i}" title="${names[i]}">
     ${i===active?checked:''}${!i&&accessories[kind]?icon('none'):kind==='bg'&&(i===1||i===7&&!state.photo)?`<span class="${i===1?'checker':'upload'}">${i===7?'+':''}</span>`:`<canvas width="${tab===3?180:200}" height="${tab===3?180:160}" data-id="${i}"></canvas>`}
     <span class="name">${names[i]}</span></button>`).join('')+'</div>';
  if(total>1)box.insertAdjacentHTML('beforeend',`<div class="pages"><button data-act="prev" aria-label="Önceki sayfa">${icon('back')}</button>${Array.from({length:total},(_,i)=>`<button class="dot" aria-label="Sayfa ${i+1}" data-act="page" data-val="${i}" ${selected(page===i)}></button>`).join('')}<button data-act="next" aria-label="Sonraki sayfa">${icon('next')}</button></div>`);
  if(tab===2)box.insertAdjacentHTML('beforeend',`<strong>Saç rengi</strong>${swatches('tint',hairColors,hairNames,state.pet[1].tint)}`);
  if(tab===1&&state.mode===2)box.insertAdjacentHTML('beforeend',`<button class="family" data-act="family" ${selected(state.family)}>${icon('paw')} Yavru kedileri ekle ${checked}</button>`);
  if(tab===3){
   box.insertAdjacentHTML('beforeend','<input type="file" accept="image/png,image/webp,image/jpeg" id="photo" hidden><label class="color">Renk seç <input type="color" id="color"></label>');
   $('#color').value=state.color;$('#color').oninput=e=>commit(s=>{s.bg=6;s.color=e.target.value},false);
   $('#color').onchange=()=>refresh();$('#photo').onchange=loadPhoto
  }
  all('.tile canvas').forEach(el=>tileArt(el,kind,+el.dataset.id,state,who))
 }
 all('.colors button').forEach((b,i)=>b.style.backgroundColor=(tab===2?hairColors:inks)[i]);
 if(focusKey)all('button').find(el=>el.dataset.act===focusKey[0]&&el.dataset.val===focusKey[1])?.focus({preventScroll:true});
}
function segment(act,names,val){
 return `<div class="segment">${names.map((name,i)=>`<button data-act="${act}" data-val="${i}" ${selected(i===val)}>${name}</button>`).join('')}</div>`
}
function dropdown(list,index){
 return `<label class="select"><select aria-label="${tab?'Aksesuar türü':'Kıyafet türü'}">${list.map((n,i)=>`<option ${i===index?'selected':''}>${n}</option>`).join('')}</select>${icon('down')}</label>`
}
function swatches(act,cols,names,index){
 return `<div class="colors">${cols.map((color,i)=>`<button title="${names[i]}" aria-label="${names[i]}" data-act="${act}" data-val="${act==='ink'?color:i}" ${selected(act==='ink'?index===color:index===i)}></button>`).join('')}</div>`
}
$('#options').onchange=e=>{
 if(e.target.tagName!=='SELECT')return;
 const index=e.target.selectedIndex;
 if(e.target.id==='build'){
  commit(s=>s.pet[who].normal=index===1);
  $('#build').focus({preventScroll:true});return;
 }
 if(tab===0)filter=index;else part=['hat','glasses','food'][index];
 page=0;refresh();$('.select select').focus({preventScroll:true})
};
let decoding=false;
async function loadPhoto(e){
 const f=e.target.files[0];if(!f)return;
 e.target.value='';
 if(decoding)return notify('Önceki fotoğraf hâlâ hazırlanıyor.');
 if(!f.size||f.size>maxBytes)return notify('En fazla 12 MB boyutunda bir fotoğraf seç.');
 decoding=true;
 let url;
 try{
  const bytes=new Uint8Array(await f.arrayBuffer());
  const [width,height]=checkImage(bytes,f.type);
  url=URL.createObjectURL(f);
  const pic=new Image();pic.src=url;await pic.decode();
  if(!e.target.isConnected)return;
  if(pic.naturalWidth*pic.naturalHeight!==width*height)throw Error('Invalid image dimensions');
  const w=pic.width,h=pic.height,size=Math.min(w,h),c=surface(960);
  c.getContext('2d').drawImage(pic,(w-size)/2,(h-size)/2,size,size,0,0,960,960);
  const photo=c.toDataURL('image/jpeg',.86);images[photo]=c;
  commit(s=>{s.photo=photo;s.bg=7})
 }catch{notify('En fazla 25 MP sabit JPEG, PNG veya WebP seç.')}
 finally{decoding=false;if(url)URL.revokeObjectURL(url)}
}
let language='tr',article='help';
function showArticle(kind){
 article=kind;
 const en=language==='en';
 const title=kind==='info'?(en?'About This Project':'Proje Hakkında'):(en?'How to Use':'Nasıl kullanılır?');
 dialog(title,`<div class="reading"><div class="segment" role="group" aria-label="${en?'Language':'Dil'}">
  <button data-act="lang" data-val="tr" lang="tr" ${selected(!en)}>Türkçe</button>
  <button data-act="lang" data-val="en" lang="en" ${selected(en)}>English</button>
 </div>${$('#'+kind+'-'+language).innerHTML}</div>`,language);
}
function dialog(title,content,lang='tr'){
 $('#dialog').lang=lang;
 $('#modal').innerHTML=`<div class="dialogTop"><h2 id="modalTitle">${title}</h2><button data-act="close" aria-label="${lang==='en'?'Close':'Kapat'}">${icon('close')}</button></div>${content}`;
 if(!$('#dialog').open)$('#dialog').showModal();
 $('#dialog').scrollTop=0;
}
$('#dialog').onclick=e=>{if(e.target===$('#dialog'))$('#dialog').close()};
function showFavorites(){
 dialog('Favorilerim',favorites.length?`<div class="saved">${favorites.map((_,i)=>`<div><button data-act="restore" data-val="${i}" aria-label="Favori ${i+1}"><canvas width="320" height="320" class="checker"></canvas></button><button data-act="remove" data-val="${i}" aria-label="Kaldır">${icon('close')}</button></div>`).join('')}</div>`:'<p>Önizlemedeki kalbe dokunarak Catmoji’ni bu tarayıcıya kaydedebilirsin.</p>');
 all('.saved canvas').forEach((el,i)=>draw(el,favorites[i]));
}
function like(i){
 const next=favorites.slice();
 if(i<0)next.unshift(savedDesign(state));else next.splice(i,1);
 if(next.length>maxFavorites||new Set(next.map(s=>s.photo).filter(Boolean)).size>maxPhotos)return notify('Favoriler dolu. Önce bir favoriyi kaldır.');
 try{localStorage.setItem(key,encode(next.concat(deferredFavorites).map(storedFavorite)));favorites=next;prunePhotos();updatePreview();if($('#dialog').open)showFavorites();else notify(i<0?'Favorilere eklendi':'Favorilerden çıkarıldı')}
 catch{notify('Favori kaydedilemedi. Tarayıcı depolamasını kontrol et.')}
}
function stickerDialog(){
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const phone=ios||/Android/.test(navigator.userAgent)||navigator.userAgentData?.mobile;
 const preview=surface(512);
 const filename='catmoji-sticker.png';
 dialog('WhatsApp Sticker',`<div class="stickerGuide">
  <img class="sample checker" alt="Catmoji önizlemesi">
  ${state.bg===1?'':'<label class="removeBG"><input type="checkbox" id="removeBG">Arka planı kaldır</label>'}
  <a class="press full green" id="savePicture" download="${filename}"></a>
  ${phone?'':'<a id="openWeb" class="openWeb" href="https://web.whatsapp.com/" target="_blank" rel="noopener noreferrer">WhatsApp Web’i aç ↗</a>'}
  <div class="saveHint" role="status"></div>
  <ol>
   <li>${phone?'WhatsApp’ta':'WhatsApp Web’de'} bir sohbet aç.</li>
   <li><b>Çıkartmalar → Oluştur</b>’u aç.</li>
   <li>${phone?'Galeriden kaydettiğin görseli seç.':'İndirilenler’den <b>catmoji-sticker</b> görselini seç.'} <span id="keepTip"></span>Gönder’e dokun.</li>
  </ol>
 </div>`);
 const save=$('#savePicture'),hint=$('.saveHint'),remove=$('#removeBG'),web=$('#openWeb');
 function prepare(){
  const cut=state.bg===1||!!remove?.checked;
  draw(preview,state,cut);
  // A real image also supports long-press saving in mobile browsers.
  const url=preview.toDataURL('image/png');
  $('.stickerGuide img').src=save.href=url;
  save.className='press full green';
  save.innerHTML=icon('download')+(phone?'Görseli kaydet':'Görseli indir');
  hint.textContent='';
  if(web){web.className='openWeb';web.textContent='WhatsApp Web’i aç ↗'}
  $('#keepTip').textContent=cut?'':'Önizlemede arka planlı hali seç. ';
  setupPictureSave(url,save,hint,web,phone,ios,filename);
 }
 if(remove)remove.onchange=prepare;
 prepare();
}
function setupPictureSave(url,save,hint,web,phone,ios,filename){
 const fallback=()=>{hint.textContent='Görsele basılı tutup fotoğraflarına da kaydedebilirsin.'};
 if(phone)fallback();
 if(ios&&navigator.share&&navigator.canShare){
  // Prepare the file before the tap so the share sheet retains user activation.
  const bytes=Uint8Array.from(atob(url.split(',')[1]),ch=>ch.charCodeAt(0));
  const data={files:[new File([bytes],filename,{type:'image/png'})]};
  if(navigator.canShare(data)){
   hint.textContent='Açılan menüde “Görüntüyü Kaydet”i seç.';
   save.onclick=async e=>{
    e.preventDefault();
    try{await navigator.share(data)}
    catch(err){fallback();if(err.name!=='AbortError')save.onclick=null}
   };
   return;
  }
 }
 save.onclick=()=>{
  hint.textContent=phone?'Görseli galeride bulamazsan İndirilenler’e bak.':'İndirme başlatıldı.';
  save.innerHTML=icon('download')+'Tekrar indir';
  if(web){
   web.className='press full green';web.innerHTML=icon('wa')+'WhatsApp Web’i aç';
   save.className='openWeb';
  }
 };
}
function downloadDialog(){
 dialog('Catmoji’ni indir',`<canvas class="sample checker" width="512" height="512"></canvas>
 <div class="fields"><label>Format<select id="format"><option value="png">PNG</option>${state.bg===1?'':'<option value="jpeg">JPEG</option>'}<option value="webp">WebP</option><option value="sticker">Sticker (WebP)</option></select></label>
 <label>Çözünürlük<select id="size">${[256,512,1024,2048].map(n=>`<option value="${n}" ${n===1024?'selected':''}>${n} × ${n}</option>`).join('')}</select></label></div>
 <button class="press full pink" data-act="export" data-val="0">${icon('download')}Dosyayı indir</button><p id="error" role="alert"></p>`);
 const size=$('#size'),format=$('#format');
 let previous=size.value;
 format.onchange=()=>{
  const sticker=format.value==='sticker';
  if(!size.disabled)previous=size.value;
  size.disabled=sticker;size.value=sticker?'512':previous;
  $('#error').textContent='';
  draw($('.sample'),state)
 };
 draw($('.sample'),state)
}
async function saveFile(sticker,b){
 b.disabled=true;
 try{
  const type=sticker?'webp':$('#format').value,c=surface(sticker?512:+$('#size').value);
  draw(c,state);
  let blob;
  for(let quality=.94;quality>.05;quality-=.08){
   blob=await new Promise(r=>c.toBlob(r,'image/'+type,quality));
   if(!blob||blob.type!=='image/'+type)throw Error('Tarayıcın bu formatı desteklemiyor. PNG için İndir seçeneğini kullan.');
   if(!sticker||blob.size<100000)break;
  }
  if(sticker&&blob.size>=100000)throw Error('Sticker çok büyük. Daha sade bir kombin dene.');
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);
  link.download=`catmoji-${sticker?'sticker':c.width}.${type}`;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  $('#dialog').close();notify('İndirme başlatıldı')
 }catch(e){if($('#error'))$('#error').textContent=e.message}finally{b.disabled=false}
}
function shuffle(s){
 const rand=n=>Math.floor(Math.random()*n);
 s.bg=[0,2,3,4,5][rand(5)];
 for(const [i,p] of s.pet.entries()){
  p.shirt=rand(clothes.length);p.hat=rand(8);p.glasses=rand(2)?rand(accessories.glasses.length):0;p.food=rand(3)?0:rand(4);
  if(i){p.hair=rand(accessories.hair.length);p.tint=rand(hairColors.length)}
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b||!ready)return;
 const act=b.dataset.act,v=+b.dataset.val;
 switch(act){
  case 'mode':page=0;who=v===2?0:v;commit(s=>s.mode=v);break;
  case 'who':who=v;page=0;refresh();break;
  case 'tab':tab=v;page=0;refresh();break;
  case 'prev':case 'next':case 'page':page=act==='page'?v:(page+total+(act==='prev'?-1:1))%total;refresh();break;
  case 'item':
   if(tab===3&&v===7){$('#photo').click();break}
   commit(s=>{
    if(tab===3)s.bg=v;else if(tab===2)s.pet[1].hair=v;
    else s.pet[who][tab===0?'shirt':part]=v
   });break;
  case 'family':commit(s=>s.family=!s.family);break;
  case 'tint':commit(s=>{s.pet[1].tint=v;s.pet[1].hair||=1});break;
  case 'position':commit(s=>s.position=v);break;
  case 'ink':commit(s=>s.ink=b.dataset.val);break;
  case 'undo':case 'redo':go(act==='undo');break;
  case 'shuffle':commit(shuffle);break;
  case 'reset':page=tab=filter=who=0;part='hat';commit(s=>Object.assign(s,initial()));break;
  case 'like':like(match(state));break;
  case 'favorites':showFavorites();break;
  case 'restore':$('#dialog').close();page=tab=filter=who=0;commit(s=>Object.assign(s,favorites[v]));break;
  case 'remove':like(v);break;
  case 'close':$('#dialog').close();break;
  case 'expand':dialog('Önizleme','<canvas class="big checker" width="1024" height="1024"></canvas>');draw($('.big'),state);break;
  case 'save':downloadDialog();break;
  case 'sticker':stickerDialog();break;
  case 'export':saveFile($('#format').value==='sticker',b);break;
  case 'help':case 'info':showArticle(act);break;
  case 'lang':
   language=b.dataset.val==='en'?'en':'tr';showArticle(article);
   $('.reading button[aria-pressed=true]').focus({preventScroll:true});break;
 }
});
document.addEventListener('keydown',e=>{
 if(!ready||$('#dialog').open||e.target.tagName==='INPUT'||!(e.ctrlKey||e.metaKey))return;
 if(e.key.toLowerCase()==='z'){e.preventDefault();go(!e.shiftKey)}
});
async function boot(){
 await Promise.all(Object.entries(sources).map(async ([id,url])=>{
  const img=new Image();img.src=url;await img.decode();images[id]=img;
 }));
 await restoreFavorites();
 await document.fonts.ready;ready=true;refresh();miniPreview()
}
boot().catch(e=>{console.error(e);notify('Görseller yüklenemedi. Sayfayı yenile.')});
