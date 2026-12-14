function backdrop(c,id,s){
 if(id===0)c.drawImage(images.garden,0,0,1000,1000);
 if(id>=2&&id<=5)c.drawImage(images.scenes,2+(id%2)*627,id>=4?629:2,622,622,0,0,1000,1000);
 if(id===6){c.fillStyle=s.color;c.fillRect(0,0,1000,1000)}
 if(id===7&&images[s.photo])c.drawImage(images[s.photo],0,0,1000,1000);
}
function character(c,who,p,x,y,k,tilt=0,family=false){
 c.save();c.translate(x,y);c.scale(k,k);c.rotate(tilt);
 const center=who?1136:405,srcX=who?768:0;
 c.drawImage(p.normal?images.normal:images.cats,srcX,0,768,1024,srcX-center,0,768,1024);
 if(p.normal||p.shirt){
  const layer=surface(650,510),ctx=layer.getContext('2d');
  ctx.translate(325,-408);
  if(p.normal)shorts(ctx,who);
  shirt(ctx,p.shirt,who,false,!!tilt,p.normal,family);
  c.save();c.filter='blur('+Math.max(.4,c.getTransform().a*1.4)+'px)';
  c.drawImage(layer,-325,408);c.restore();
 }
 if(who&&p.hair){
  const box=[null,[-292,-70,584,453],[-296,-66,592,610],[-348,-75,696,470],[-308,-94,616,476],[-307,-88,614,766]][p.hair];
  c.drawImage(wig(p.hair,p.tint),...box);
 }
 if(p.glasses){
  c.save();c.translate(who?-6:4,who?275:247);c.rotate(who?.022:-.035);c.scale(.92,1);
  glasses(c,p.glasses);c.restore();
 }
 if(p.hat){
  const [tx,ty,w,h,r]=[null,[-18,0,483,281,-.04],[151,72,182,113,.38],[0,-5,264,200,0],[0,-21,475,342,0],[34,-5,533,306,0],[0,90,458,188,0],[0,-25,393,262,0]][p.hat];
  c.save();c.translate(tx,ty+(who?20:0)-(p.hair?48:0));c.rotate(r);
  sprite(c,hatId[p.hat],0,0,w,h);c.restore();
 }
 if(p.food){
  c.save();
  if(p.normal){c.translate(who?0:3,315);c.scale(.52,.58)}
  const w=[0,329,345,255][p.food];
  sprite(c,p.food+8,0,694,w,w*.92);
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   const x=w/2-10;
   const arm=new Path2D(`M321 681 Q346 800 279 810 Q226 818 ${x} 790
    C${x-64} 779 ${x-54} 674 ${x+6} 678 Q226 693 249 690 Q260 647 321 681Z`);
   c.shadowColor='#230d212b';c.shadowBlur=8;c.shadowOffsetY=4;
   c.fillStyle=gradient(c,[0,670,0,820],who?[[0,'#eedbdb'],[.35,'#f7e7e7'],[.77,'#ebd4d4'],[1,'#bb9caa']]:[[0,'#866c6e'],[.35,'#997e7c'],[.8,'#71595e'],[1,'#503f49']]);
   c.fill(arm);c.shadowColor='transparent';
   const g=c.createRadialGradient(x+14,719,0,x+20,730,75);
   g.addColorStop(0,who?'#fff3f2':'#ae8d8a');g.addColorStop(1,who?'#fff3f200':'#ae8d8a00');
   c.fillStyle=g;c.fill(arm);c.restore();
  }
  c.restore();
 }
 c.restore();
}
function draw(canvas,s,sticker=false){
 const c=canvas.getContext('2d'),d=canvas.width/1000;
 c.save();c.scale(d,d);c.clearRect(0,0,1000,1000);c.imageSmoothingQuality='high';
 const cut=sticker||s.bg===1;
 if(!cut)backdrop(c,s.bg,s);
 const both=s.mode===2, pair=both?[0,1]:[s.mode],family=both&&s.family;
 let padding=0;
 for(const who of pair){
  const p=s.pet[who];
  padding=Math.max(padding,([0,145,10,110,198,163,10,158][p.hat])+(p.hair?(p.hat?48:100):0));
 }
 const top=(cut?40:56)+(s.text&&s.position===0?100:0),bottom=cut&&s.text&&s.position?862:971;
 const photoBottom=family&&s.text&&s.position?863:992;
 const cropHeight=family?935:pair.some(i=>s.pet[i].normal)?905:815;
 const scale=cut?Math.min(both?.75:1,(bottom-top)/(1018+padding)):Math.min(both?(s.pet[1].hair===3?.96:1.054):1.22,(photoBottom-top)/(cropHeight+padding));
 const base=cut?(top+bottom+(padding-1018)*scale)/2:top+padding*scale;
 const spread=cut?226:both?Math.min(218,scale*223):0;
 for(const who of pair){
  const factor=both&&who?.93:1;
  const y=base+(1-factor)*scale*970;
  const x=both?500+(who?spread:-spread):500;
  if(!cut&&y+scale*factor*990<1000)ellipse(c,x,y+scale*factor*985,230*scale,26*scale,'#34233140');
  character(c,who,s.pet[who],x,y,scale*factor,both?(who?.035:-.035):0,family);
 }
 if(family){
  // Keep the babies below the parents' faces and above a bottom caption.
  const feet=Math.min(base+scale*1015,s.text&&s.position?863:984);
  const height=Math.min(385,scale*397,feet-base-scale*562);
  c.save();
  c.shadowColor='#34132642';c.shadowBlur=12*d;c.shadowOffsetY=5*d;
  c.drawImage(images.babies,500-height*.75,feet-height,height*1.5,height);
  c.restore();
 }
 if(s.text){
  c.font='1000 82px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.lineJoin='round';c.strokeStyle=s.ink==='#22202a'?'white':'#251928';c.lineWidth=14;
  const y=s.position?925:82;c.strokeText(s.text,500,y,916);c.fillStyle=s.ink;c.fillText(s.text,500,y,916)
 }
 c.restore();
}
function face(canvas,id){
 const c=canvas.getContext('2d');c.save();c.scale(canvas.width/100,canvas.height/100);
 const head=(who,x,y,w)=>c.drawImage(images.cats,who?876:146,who?39:20,517,517,x,y,w,w);
 if(id===2){head(0,-5,14,67);head(1,42,23,61)}else head(id,1,1,98);
 c.restore();
}
function tileArt(el,kind,id,s,who){
 const c=el.getContext('2d');c.imageSmoothingQuality='high';
 if(kind==='bg'){c.scale(.18,.18);backdrop(c,id,s);return}
 c.translate(100,80);
 if(kind==='shirt'){
  c.scale(.307,.334);c.translate(0,-668);shirt(c,id,who,true);
 }else if(kind==='glasses'){c.scale(.43,.48);glasses(c,id)}
 else if(kind==='hair'){const w=id===5?112:170;c.drawImage(wig(id,s.pet[1].tint),-w/2,-70,w,140)}
 else{
  const item=kind==='food'?id+8:hatId[id],r=props[item],k=Math.min(180/r[2],144/r[3]);
  sprite(c,item,0,0,r[2]*k,r[3]*k)
 }
}
