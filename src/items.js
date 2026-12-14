const images={},cats=['Tom','Angela','İkisi'],backgrounds=['Bahar','Şeffaf','İstanbul','Stadyum','Kalpler','Sahil','Düz renk','Fotoğraf'];
const clothes=[
 ['Klasik','#275bca','#77afff'],
 ['Fenerbahçe','#162654','#ffdf20',36],
 ['Galatasaray','#b80d28','#ffa819',141,'half'],
 ['Beşiktaş','#15151b','#fff',114],
 ['Trabzonspor','#861638','#6dc9ef',449],
 ['Leopar','#e9b270','#381b18',0,'leo'],
 ['Kalpli','#ff8ec4','#ffe7f8',0,'heart'],
 ['Siyah','#242329','#44434a',0,'solid'],
 ['Yalovaspor','#dd1631','#047452',9935],
 ['Aydınspor','#151515','#fff',45468,'half'],
 ['Alanyaspor','#ff7418','#16763a',11282],
 ['Iğdırspor','#008644','#ffffff',74664],
 ['Başakşehir','#fa7527','#19294d',6890,'solid'],
 ['Rizespor','#1253ac','#00a862',126],
 ['Çorum FK','#d12631','#19191d',37951,'half'],
 ['Erzurumspor','#77c6f8','#fff',39722],
 ['Eyüpspor','#693789','#ffda47',7160,'solid'],
 ['Gaziantep FK','#bd1626','#19191d',2832],
 ['Gençlerbirliği','#1c171c','#d91e2f',820],
 ['Göztepe','#da172c','#ffcf21',1467,'half'],
 ['Kasımpaşa','#263770','#f6f7ff',10484],
 ['Kocaelispor','#00804a','#17181b',120],
 ['Konyaspor','#00824e','#fff',2293],
 ['Samsunspor','#ee252a','#fff',152,'solid'],
 ['Beyaz','#fff','#e3e0e2',0,'solid'],['Lila','#b294ee','#74569a',0,'solid'],
 ['Çilek','#ef3858','#ffffff',0,'heart'],['Mint','#6cdcc4','#338c85',0,'solid'],
 ['Güneş','#ffcc49','#ff9424',0,'solid'],['Deniz','#7bc9f1','#ecffff',0,'solid'],
 ['Gökkuşağı','#fa668f','#915bbb',0,'rainbow'],['Zümrüt','#118061','#064931',0,'solid']
];
const props=[
 [24,33,364,260],[433,52,395,240],[866,25,366,270],
 [14,390,395,162],[430,375,400,192],[880,308,338,303],
 [23,635,386,261],[430,659,394,202],[861,630,372,279],
 [37,918,342,327],[439,931,365,312],[876,934,341,314]
];
const hairBox=[[25,49,594,495],[676,5,630,630],[0,674,675,516],[687,655,618,508]];
const hairColors=['#793b20','#251d24','#eabc65','#ac3928','#ef79a5','#9265d3','#469dd0','#c4b9b5'];
const hairNames=['Kestane','Siyah','Sarı','Kızıl','Pembe','Mor','Mavi','Gümüş'];
const accessories={
 hat:['Yok','Şapka','Fiyonk','Taç','Bere','Noel','Çiçek','Silindir'],
 glasses:['Yok','Leopar','Siyah','Kalpli','Yuvarlak','Altın','Pembe','Kırmızı','Düz siyah'],
 food:['Yok','Popeyes','Burger','Çay'],
 hair:['Doğal','Kahküllü','Dalgalı','Çift kuyruk','Çift topuz','Uzun kahküllü']
};
const hatId=[null,0,1,2,5,6,7,8];
const hairCache=new Map();
function surface(w,h=w){
 const c=document.createElement('canvas'); c.width=w;c.height=h;return c;
}
function ellipse(c,x,y,rx,ry,color,angle=0){
 c.beginPath();c.ellipse(x,y,rx,ry,angle,0,2*Math.PI);c.fillStyle=color;c.fill();
}
function gradient(c,coords,stops){
 const g=c.createLinearGradient(...coords);for(const [n,col] of stops)g.addColorStop(n,col);return g;
}
function sprite(c,id,x,y,w,h){
 const rect=props[id];c.drawImage(images.props,...rect,x-w/2,y-h/2,w,h)
}
function wig(id,col){
 const key=id+'-'+col;
 if(hairCache.has(key))return hairCache.get(key);
 const src=id===5?images.long:images.hair;
 const box=hairBox[id-1]||[0,0,src.width,src.height];
 const out=id===5?surface(674,842):surface(box[2],box[3]),c=out.getContext('2d');
 c.drawImage(src,...box,0,0,out.width,out.height);
 if(col){
  const pixels=c.getImageData(0,0,out.width,out.height),p=pixels.data;
  const rgb=hairColors[col].slice(1).match(/../g).map(v=>parseInt(v,16));
  for(let j=0;j<p.length;j+=4){
   if(!p[j+3]|| (id===3 && p[j+2]>p[j+1]*.94 && p[j+2]>60))continue;
   const light=(p[j]*.55+p[j+1]*.35+p[j+2]*.1)/91;
   for(let k=0;k<3;k++) p[j+k]=light<1?rgb[k]*light:rgb[k]+(255-rgb[k])*(light-1)*.45;
  }
  c.putImageData(pixels,0,0);
 }
 if(hairCache.size>=8)hairCache.delete(hairCache.keys().next().value);
 hairCache.set(key,out);return out;
}
let spots;
function leopard(c){
 if(!spots){
  spots=surface(160);
  const a=spots.getContext('2d');a.fillStyle='#e9b36f';a.fillRect(0,0,160,160);
  let seed=4;const random=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=i*40+17+random()*6,y=j*40+16+random()*7;
   a.save();a.translate(x,y);a.rotate(6*random());a.scale(1,.55+.5*random());
   ellipse(a,0,0,12,12,'#a55a29');
   for(let n=0;n<3;n++)ellipse(a,12*Math.cos(2.1*n),12*Math.sin(2.1*n),4+random()*2,6+random()*6,'#321917',2.1*n);
   a.restore();ellipse(a,x-16,y+17,2+random()*3,3,'#321917');
  }
 }
 return c.createPattern(spots,'repeat');
}
// Round acetate front with high hinges. The transparent openings leave the eyes visible.
function acetateGlasses(c,black){
 const lens=new Path2D('M26 -14C25 -63 73 -77 116 -74 C169 -71 196 -49 191 6 C187 54 156 77 112 74 C64 71 30 33 26 -14Z');
 const frame=new Path2D('M-1 -61Q17 -61 30 -57Q37 -56 44 -62C76 -90 132 -91 179 -70Q196 -64 218 -61Q224 -60 222 -44Q204 -41 203 -17C200 49 173 84 113 83C57 82 19 37 13 -12Q12 -41 -1 -41Z');
 frame.addPath(lens);
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1);
  c.fillStyle=gradient(c,[80,-85,135,72],[[0,'#fff4'],[.5,'#fff0'],[1,'#fff2']]);c.fill(lens);
  c.shadowColor='#230f1460';c.shadowBlur=4;c.shadowOffsetY=4;
  c.fillStyle=gradient(c,[0,-85,0,84],black
   ? [[0,'#232327'],[.39,'#09090a'],[.65,'#111113'],[1,'#1a1a1d']]
   : [[0,'#241516'],[.39,'#331911'],[.65,'#1e1010'],[1,'#402116']]);
  c.fill(frame,'evenodd');c.shadowColor='transparent';
  if(!black){
   c.save();c.clip(frame,'evenodd');
   // Stagger the caramel flecks on the left and right halves.
   const flecks=[[6,-49],[31,-42],[21,-14],[60,-68],[78,-80],[121,-79],[162,-73],[197,-59],[200,-29],[196,10],[180,41],[162,68],[115,80],[71,68],[43,42],[25,18]];
   flecks.forEach(([x,y],i)=>{
    c.save();c.translate(x+(sign<0?7:0),y);c.rotate(i*1.7+sign);
    c.fillStyle=gradient(c,[-10,0,9,1],[[0,'#773608'],[.56,i%3?'#db8731':'#a05b1e'],[1,'#6a3012']]);
    c.fill(new Path2D('M-9 -7L-1 -10L4 -5L9 -8L7 8L-3 11L-6 3Z'));c.restore();
   });
   c.restore();
  }
  c.strokeStyle=black?'#040405':'#1a0d0bba';c.lineWidth=1.8;c.stroke(frame);
  c.strokeStyle=black?'#ffffff59':'#fff3da99';c.lineCap='round';c.lineWidth=2.2;
  c.stroke(new Path2D('M47 -61 Q84 -91 139 -79 M158 65 Q144 75 119 76 M4 -58Q13 -58 19 -56'));
  for(const x of [199,211])ellipse(c,x,-52,2.8,2.8,black?'#bfc0c5':'#ffdfaa');
  c.strokeStyle='#fffcf39e';c.lineWidth=5;c.stroke(new Path2D('M53 -45Q67 -58 87 -60'));
  c.restore();
 }
}
function glasses(c,id){
 if(id===1||id===8){acetateGlasses(c,id===8);return}
 if(id===2||id===3){sprite(c,id===2?3:4,0,0,440,177);return}
 const gold=id===5,rx=83,ry=78;
 const rim=[,,,, '#261d29','#e4ae4b','#f7459a','#b70024'][id];
 c.save();c.strokeStyle=rim;c.lineWidth=gold?6:11;
 c.lineCap='round';c.shadowColor='#260f183f';c.shadowBlur=3;c.shadowOffsetY=4;
 c.stroke(new Path2D('M-30 -4Q0 -28 30 -4 M-210 -23l30 4 M210 -23l-30 4'));
 for(const s of [-1,1]){
  const x=s*107;c.beginPath();c.ellipse(x,0,rx,ry,-s*.08,0,2*Math.PI);
  c.fillStyle=gradient(c,[x-60,-65,x+30,60],[[0,'#ffffff73'],[.38,'#fff1'],[.7,'#d3eaff11'],[1,'#fff3']]);
  c.fill();c.stroke();c.save();c.clip();c.lineWidth=7;c.strokeStyle='#fff8';c.shadowColor='transparent';
  c.beginPath();c.moveTo(x-64,-24);c.quadraticCurveTo(x-53,-43,x-30,-47);c.stroke();c.restore();
 }
 c.restore();
}
