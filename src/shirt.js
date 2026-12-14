// Outlines in source sheet coordinates relative to each cat's center.
const outlines=[
 'M-200 448Q-262 494-300 576L-217 627Q-246 670-238 703Q-225 742-256 795C-136 869 128 870 254 797Q227 749 239 706Q252 676 219 626L297 576Q256 485 201 448C104 540-106 544-200 448Z',
 'M-173 480C-161 545-238 611-250 691Q-236 753-266 799C-143 891 139 896 267 800Q241 769 253 686C239 592 182 554 181 471C83 566-75 578-173 480Z'
];
const regularOutlines=[
 'M-86 499Q-130 526-148 592L-88 616Q-94 644-106 698Q-100 745-113 762C-77 789 84 790 118 762Q104 745 113 698L97 616L156 592Q138 521 94 499C48 540-44 541-86 499Z',
 'M-85 511L-68 517C-57 571 59 571 71 517L86 511C65 559 91 607 108 703Q102 740 115 762Q6 802-115 762Q-102 741-108 703C-93 626-66 562-85 511Z'
];
// Permanent shorts fit just under the two different shirt hems on the normal bodies.
function shorts(c,who){
 c.save();
 c.translate(who?0:3,0);
 const waist=who?'M-114 759Q0 797 114 759':'M-114 760C-72 786 77 787 114 760';
 const shape=new Path2D(waist+' Q121 807 115 877 Q68 890 9 879 L0 842 L-9 879 Q-68 890-115 877 Q-121 807-114 759Z');
 c.clip(shape);
 const [dark,mid,light]=who?['#93496f','#d879a1','#f496b8']:['#142745','#284772','#416498'];
 c.fillStyle=gradient(c,[-119,0,119,0],[
  [0,dark],[.13,mid],[.29,light],[.47,mid],[.5,dark],[.53,mid],[.71,light],[.87,mid],[1,dark]
 ]);
 c.fillRect(-125,750,250,150);
 c.fillStyle=gradient(c,[0,765,0,888],[[0,'#200f3359'],[.39,'#29173300'],[.77,'#28183c08'],[1,'#21102b44']]);
 c.fillRect(-125,750,250,150);
 c.strokeStyle='#1b0f283a';c.lineWidth=11;c.stroke(new Path2D(waist));
 const hems=new Path2D('M-118 862 Q-65 874-6 864 M6 864 Q65 874 118 862');
 c.lineWidth=4;c.strokeStyle='#210f302e';c.stroke(hems);
 c.translate(0,5);c.lineWidth=6;c.strokeStyle='#ffffff36';c.stroke(hems);
 c.restore();
}
const mini='M-125 440L-236 490L-307 610L-200 673L-164 621L-171 879Q0 901 171 879L164 621L200 673L307 610L236 490L125 440Q0 534-125 440Z';
function shirt(c,id,who,thumb=false,duo=false,normal=false,family=false){
 if(!id&&!thumb)return;
 let [,base,trim,badge,style]=clothes[id];
 if(!id&&who){base='#ffb3dd';trim='#e885c1'}
 const shape=new Path2D(thumb?mini:(normal?regularOutlines:outlines)[who]);c.save();c.clip(shape);
 c.fillStyle=style==='leo'?leopard(c):base;c.fillRect(-320,410,640,500);
 c.fillStyle=trim;
 if(style==='half')c.fillRect(0,410,320,500);
 else if(badge&&!style){
  const width=normal?43:thumb?75:97;
  for(let s=-1;s<=1;s+=2){
   const x=s*width;
   c.fill(new Path2D(`M${x*.48} 420L${x*1.35} 420Q${x*1.68} 640 ${x*1.57} 900H${x*.56}Z`));
  }
 }else if(style==='rainbow'){
  const step=normal?46:66;
  ['#ff9857','#ffdd58','#76d789','#6cbdf5','#bb91eb'].forEach((v,i)=>{c.fillStyle=v;c.fillRect(-315,555+i*step,630,step+2)});
 }
 c.lineWidth=normal?14:thumb?34:22;c.strokeStyle=trim;
 if(normal)c.stroke(new Path2D(who?'M-78 510C-64 583 61 583 80 510':'M-87 496C-52 554 56 554 97 496 M-149 580L-84 607 M94 607L159 580'));
 else c.stroke(new Path2D(thumb?'M-135 430Q0 590 135 430 M-315 585l139 82 M315 585l-139 82':who?'M-185 476C-64 599 73 577 193 469':'M-200 447C-97 567 114 559 207 440 M-310 555L-210 620 M309 550L210 617'));
 c.lineWidth=12;c.strokeStyle='#37203513';c.stroke(shape);
 const side=normal?108:thumb?175:245;
 c.fillStyle=gradient(c,[-side,0,side,0],[[0,'#1a0a283d'],[.18,'#1101271e'],[.49,'#ffffff10'],[.78,'#0000'],[1,'#1504263b']]);c.fillRect(-320,400,640,550);
 c.fillStyle=gradient(c,[0,thumb?450:490,0,normal?790:thumb?900:862],[[0,'#1906245e'],[.25,'#0d001606'],[.56,'#fff1'],[.94,'#1103231a'],[1,'#04001446']]);c.fillRect(-320,400,640,550);
 if(badge){
  const d=normal?60:thumb?110:90;c.shadowColor='#fff';c.shadowBlur=2;
  const center=family&&!who?(normal?-44:-90):normal?43:thumb?78:duo&&!who?50:103;
  const h=d*images[badge].height/images[badge].width;
  c.drawImage(images[badge],center-d/2,(thumb?610:621)-h/2,d,h)
 }else if(style==='heart'){
  if(normal){c.translate(0,229);c.scale(.62,.62)}
  c.fillStyle='white';c.fill(new Path2D('M0 752C-167 633-41 582 0 644C41 582 167 633 0 752'));
 }else if(!id){
  c.fillStyle=trim;
  if(!who){
   for(let j=-1;j<=1;j++)ellipse(c,j*68,j?620:590,30,39,trim,j*.4);
   c.fill(new Path2D('M0 656C-50 650-134 799-13 756 Q0 748 13 756C134 799 50 650 0 656'));
  }else for(const s of [-1,1]){ellipse(c,51*s,621,36,64,trim,s*.7);ellipse(c,33*s,711,23,35,trim,-s*.55)}
 }
 c.restore();
}
