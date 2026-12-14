const {chromium,webkit,firefox}=require('playwright'),fs=require('node:fs'),sharp=require('sharp'),assert=require('node:assert/strict');
(async()=>{
 const server=require('./preview.cjs');
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 server.unref();
 const origin='http://127.0.0.1:'+server.address().port;
 const url=process.env.OFFLINE==='1'?require('node:url').pathToFileURL(process.cwd()+'/index.html').href:origin+'/';
 const channel=process.env.BROWSER_CHANNEL||'msedge';
 const engine=channel==='webkit'?webkit:channel==='firefox'?firefox:chromium;
 const browser=await engine.launch(engine===chromium?{channel}:{});
 fs.mkdirSync('qa',{recursive:true});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}});p.setDefaultTimeout(5500);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e);console.log(e.message)});
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,160));console.log(errors.at(-1))}});
 await p.route(/^https?:/,route=>{
  if(route.request().url()===url)return route.continue();
  errors.push('Unexpected request');return route.abort();
 });
 const start=Date.now();
 const response=await p.goto(url);
 if(url.startsWith('http')){
  const h=response.headers();
  assert.match(h['content-security-policy'],/connect-src 'none'/);
  assert.equal(h['access-control-allow-origin'],undefined);
  assert.equal(h['x-frame-options'],'DENY');
  assert.equal(h['x-content-type-options'],'nosniff');
  assert.equal((await fetch(origin+'/src/app.js')).status,404);
  assert.equal((await fetch(origin,{method:'POST'})).status,405);
 }
 const click=async(a,v)=>p.click(`[data-act="${a}"]${v==null?'':`[data-val="${v}"]`}`),snap=async n=>p.screenshot({path:`qa/${n}.png`,fullPage:true});
 await p.waitForSelector('.tile');
 console.log(browser.version(),'ready (local)',Date.now()-start,'ms');
 if(url.startsWith('http')){
  await click('tab',3);
  const invalid=async(buffer,message)=>{
   await p.evaluate(()=>document.querySelector('#toast').textContent='');
   await p.setInputFiles('#photo',{name:'sample.png',mimeType:'image/png',buffer});
   await p.waitForFunction(t=>document.querySelector('#toast').textContent.includes(t),message);
   assert.equal(await p.evaluate(()=>state.bg),0);
  };
  await invalid(Buffer.from('invalid file'),'25 MP');
  await invalid(Buffer.alloc(12000001),'12 MB');
  const huge=Buffer.from(fs.readFileSync('assets/teams/36.png'));
  huge.writeUInt32BE(30000,16);
  await invalid(huge,'25 MP');
  await p.setInputFiles('#photo','assets/teams/36.png');
  await p.waitForFunction(()=>state.bg===7);
  await click('like');await click('item',2);await click('like');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem(key))[0].photo),'');
  await p.evaluate(()=>{
   const list=JSON.parse(localStorage.getItem(key));
   list[0].text='a <b> " & >';
   list.push(null,{}, {...list[1],photo:'https://example.invalid/photo'}, {...list[1],photo:'data:image/jpeg;base64,YQ=='});
   localStorage.setItem(key,JSON.stringify(list));
  });
  await p.reload();await p.waitForSelector('.tile');
  assert.equal(await p.innerText('#count'),'2');
  await click('favorites');await click('restore',0);await click('tab',4);
  assert.equal(await p.inputValue('#caption'),'a <b> " & >');
  await click('favorites');await click('restore',1);
  assert.equal(await p.evaluate(()=>images[state.photo].width),960);
  await p.evaluate(()=>localStorage.setItem(key,'broken'));
  await p.reload();await p.waitForSelector('.tile');
  assert.equal(await p.evaluate(()=>favorites.length),0);
  await p.evaluate(()=>localStorage.removeItem(key));
  await click('tab',3);
  const jpeg=await sharp('assets/web/garden.webp').jpeg().toBuffer();
  await p.setInputFiles('#photo',{name:'sample.jpeg',mimeType:'image/jpeg',buffer:jpeg});
  await p.waitForFunction(()=>state.bg===7);
  await click('reset');
  console.log('Storage, local uploads, CSP and captions OK');
 }
 for(const [width,height] of [[1280,820],[320,640]]){
  await p.setViewportSize({width,height});
  for(const lang of ['tr','en']){
   await click('info');await click('lang',lang);
   assert.equal(await p.getAttribute('#dialog','lang'),lang);
   assert.equal(await p.innerText('#modalTitle'),lang==='tr'?'Proje Hakkında':'About This Project');
   assert.equal(await p.locator('.reading section').count(),3);
   const copy=await p.innerText('.reading');
   for(const phrase of ['Outfit7','Talking Tom & Friends','Popeyes','WhatsApp','MIT','Cloudflare'])assert(copy.includes(phrase));
   assert.equal(await p.getAttribute('.report','href'),'mailto:kckn34@gmail.com');
   assert.equal(await p.innerText('.report'),lang==='tr'?'Telif Hakkı Bildirimi':'Report an IP Concern');
   // Playwright's WebKit screenshot helper injects a style tag blocked by our CSP.
   if(engine!==webkit)await p.locator('#dialog').screenshot({path:`qa/info-${width}-${lang}.png`});
   await p.locator('.report').scrollIntoViewIfNeeded();
   assert(await p.locator('#dialog').evaluate(el=>el.scrollWidth<=el.clientWidth));
   await p.locator('.report').click({trial:true});
   await click('close');await click('help');
   assert.equal(await p.innerText('#modalTitle'),lang==='tr'?'Nasıl kullanılır?':'How to Use');
   assert.equal(await p.locator('.reading p').count(),3);
   await p.keyboard.press('Escape');
   await p.waitForSelector('#dialog',{state:'hidden'});
  }
 }
 await p.setViewportSize({width:1440,height:900});
 console.log('Info, help, language and copyright link OK');
 if(engine!==chromium){
  await click('mode',1);await click('tab',2);await click('item',5);await click('tint',2);
  await click('sticker');await p.check('#removeBG');
  assert.match(await p.getAttribute('#savePicture','href'),/^data:image\/png/);
  await click('close');await click('save');
  const [file]=await Promise.all([p.waitForEvent('download'),click('export',0)]);
  assert.equal((await sharp(await file.path()).metadata()).width,1024);
  await p.setViewportSize({width:375,height:720});
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);console.log('Cross-engine smoke OK');return;
 }
 await snap('main');
 const shortsTest=await p.evaluate(()=>{
  const s=initial(),preview=surface(720),tile=surface(500,1024),ctx=tile.getContext('2d');
  for(const [who,pet] of s.pet.entries()){
   pet.normal=true;
   let original;
   for(let id=0;id<clothes.length;id++){
    ctx.clearRect(0,0,500,1024);
    character(ctx,who,{...pet,shirt:id},250,0,1);
    const pixels=ctx.getImageData(147,806,206,64).data;
    if(id===0)original=pixels;
    const diff=pixels.reduce((max,v,i)=>Math.max(max,Math.abs(v-original[i])),0);
    // Allow small channel rounding differences between GPU and CPU canvas filters.
    if(diff>6)throw Error('Shorts changed at shirt '+id+' by '+diff);
   }
  }
  draw(preview,s);
  return preview.toDataURL();
 });
 fs.writeFileSync('qa/sortlar.png',Buffer.from(shortsTest.split(',')[1],'base64'));

 await p.selectOption('#build',{label:'Normal'});await click('item',1);
 await click('who',1);assert.equal(await p.inputValue('#build'),'Göbekli');
 await p.selectOption('#build',{label:'Normal'});await click('item',2);
 await click('tab',2);await click('item',5);await click('tint',2);await snap('hair-long');
 await click('tab',1);await p.selectOption('.select select',{label:'Gözlükler'});await click('item',1);
 await click('family');await snap('family');
 const familyPNG=await p.locator('#preview').evaluate(c=>c.toDataURL());
 fs.writeFileSync('qa/aile.png',Buffer.from(familyPNG.split(',')[1],'base64'));
 await click('like');await click('reset');
 await click('favorites');await click('restore',0);assert.equal(await p.inputValue('#build'),'Normal');
 await click('like');await click('reset');await click('undo');assert.equal(await p.inputValue('#build'),'Normal');
 await click('redo');assert.equal(await p.inputValue('#build'),'Göbekli');
 const looks=await p.evaluate(()=>{
  const art=surface(1200,900),c=art.getContext('2d');
  for(let i=0;i<12;i++){
   const s=initial();s.mode=i<4?2:i%2;
   s.family=i===1||i===3;s.bg=i===3?1:0;
   for(let j=0;j<2;j++){
    const a=s.pet[j];a.normal=i===0?j===0:i===1?j===1:true;
    a.shirt=[0,0,2,1,3,1,9,5,2,0,6,4][i];
    a.glasses=i%2||i===4?1:0;a.food=i>7?1+i%3:0;
   }
   s.pet[1].hair=[0,0,5,5,0,5,0,5,0,1,0,0][i];
   if(i===3){s.text='aile';s.pet[0].hat=4}
   const tile=surface(300);draw(tile,s);c.drawImage(tile,i%4*300,Math.floor(i/4)*300)
  }
  return art.toDataURL()
 });
 fs.writeFileSync('qa/looks.png',Buffer.from(looks.split(',')[1],'base64'));
 await p.locator('#toast.show').waitFor({state:'hidden'});
 await p.locator('#toast').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
 await p.setViewportSize({width:390,height:844});await snap('mobile');
 await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
 await p.waitForSelector('#miniPreview');await p.screenshot({path:'qa/scrolled.png'});
 await p.evaluate(()=>window.scrollTo(0,0));
 await p.setViewportSize({width:1280,height:720});await snap('small');
 await click('item',1);await click('who',1);await click('item',2);await click('tab',2);await click('item',1);
 await click('tab',1);await p.selectOption('select',{label:'Gözlükler'});await click('item',1);
 await snap('styled');
 await click('like');await click('reset');await click('favorites');await click('restore',0);
 await click('sticker');
 let count=0;
 const take=async flag=>{
  if(flag){
   const isClear=await p.locator('#removeBG').count()===0;
   const picture=async(clear)=>{
    const [download]=await Promise.all([p.waitForEvent('download'),p.click('#savePicture')]);
    const img=sharp(await download.path());
    assert.equal(download.suggestedFilename(),'catmoji-sticker.png');
    assert.equal((await img.metadata()).width,512);
    const pixels=await img.ensureAlpha().raw().toBuffer();
    assert.equal(pixels[3],clear?0:255);
    assert.equal(await p.getAttribute('#openWeb','href'),'https://web.whatsapp.com/');
   };
   if(!isClear){
    await p.locator('#dialog').screenshot({path:'qa/sticker-dialog.png'});
    await picture(false);
    await p.check('#removeBG');await picture(true);
    await p.uncheck('#removeBG');await picture(false);
   }else await picture(true);
   await click('close');await click('save');await p.selectOption('#format','sticker');
   assert.equal(await p.inputValue('#size'),'512');
  }
  const [file]=await Promise.all([p.waitForEvent('download'),click('export',0)]);
  const path=`qa/${++count}-${file.suggestedFilename()}`;fs.writeFileSync(path,fs.readFileSync(await file.path()));
  const m=await sharp(path).metadata();console.log(path,m.width,m.height,m.hasAlpha,fs.statSync(path).size);
  if(flag){assert.equal(m.width,512);assert.equal(m.format,'webp');assert(fs.statSync(path).size<100000)}
 };
 await take(1);await click('save');await take(0);
 await click('tab',0);await click('page',1);await click('item',8);await click('who',0);await click('page',1);await click('item',9);await snap('local');
 await click('tab',3);await click('item',1);await click('save');await p.selectOption('#size','2048');await take(0);
 await click('tab',4);await p.fill('#caption','kanka selam');await click('position',0);
 await click('tab',1);await click('family');await click('sticker');await take(1);
 await click('undo');await click('redo');await click('shuffle');await click('expand');await click('close');
 await click('reset');await click('mode',1);await click('tab',2);await click('item',3);await click('tint',2);await click('tab',0);await click('item',5);
 await click('tab',1);await p.selectOption('select',{label:'Gözlükler'});await click('item',1);await snap('leo');
 await click('tab',3);await p.setInputFiles('#photo','assets/web/garden.webp');
 await p.waitForSelector('.bg [data-val="7"][aria-pressed="true"]');
 await click('save');await p.selectOption('#format','jpeg');await p.selectOption('#size','256');await take(0);
 const sheet=await p.evaluate(()=>{
  const sheet=surface(1200,1200),ctx=sheet.getContext('2d');
  for(let i=0;i<16;i++){
   const s=initial();s.mode=i<4?1:i<8?2:i%3;
   s.bg=i%6;
   s.pet[1].hair=i<4?i+1:i%5;s.pet[1].tint=i%8;
   for(let n of [0,1]){
    const a=s.pet[n];a.shirt=i;a.hat=i<4?0:(i+n)%8;a.food=i<6?0:i%4;
    a.glasses=i<4?1:i%8
   }
   const item=surface(300);draw(item,s);ctx.drawImage(item,i%4*300,Math.floor(i/4)*300)
  }
  return sheet.toDataURL()
 });
 fs.writeFileSync('qa/sheet.png',Buffer.from(sheet.split(',')[1],'base64'));
 const samples=await p.evaluate(()=>{
  const duo=initial();duo.pet[0].shirt=8;Object.assign(duo.pet[1],{shirt:9,glasses:1,hair:1});
  const solo=initial();solo.mode=1;Object.assign(solo.pet[1],{shirt:5,glasses:1,hair:3,tint:2});
  return [duo,solo].map(s=>{const canvas=surface(800);draw(canvas,s);return canvas.toDataURL('image/jpeg',.92)})
 });
 for(const [i,name] of ['yalova-aydin','leopar'].entries())fs.writeFileSync('qa/'+name+'.jpg',Buffer.from(samples[i].split(',')[1],'base64'));
 await click('reset');
 for(const width of [320,360,390,700,920,1024,1080,1366,1920]){
  await p.setViewportSize({width,height:760});
  const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert.equal(overflow,0,'Horizontal overflow at '+width);
 }
 await click('tab',0);await p.selectOption('.select select',{label:'Formalar'});
 const teams=[];
 for(let i=0;i<3;i++){
  teams.push(...await p.locator('.tile .name').allTextContents());
  await click('next');
 }
 assert.equal(new Set(teams).size,20);console.log('Teams:',teams.join(', '));
 assert(teams.includes('Iğdırspor'));
 await p.setViewportSize({width:1280,height:800});
 await click('item',11);await click('who',1);await click('item',11);
 await click('tab',1);await p.selectOption('.select select',{label:'Gözlükler'});
 assert.deepEqual((await p.locator('.glasses .name').allTextContents()).slice(0,3),['Yok','Leopar','Düz siyah']);
 assert.equal(await p.locator('.glasses .tile').count(),9);
 await click('item',8);await click('who',0);await click('item',1);
 await snap('igdir-glasses');
 await click('item',8);
 await p.locator('#preview').screenshot({path:'qa/igdir-black.png'});
 const kits=await p.evaluate(()=>{
  const legacy=initial();legacy.pet[0].shirt=11;legacy.pet[1].shirt=9;
  return [favoriteRecord(legacy).pet.map(p=>p.shirt),favoriteRecord(storedFavorite(state)).pet.map(p=>[p.shirt,p.glasses])];
 });
 assert.deepEqual(kits,[[0,9],[[11,8],[11,8]]]);
 await click('like');await p.reload();await p.waitForSelector('.tile');
 await click('favorites');await click('restore',0);
 assert(await p.evaluate(()=>state.pet.every(p=>p.shirt===11&&p.glasses===8)));
 await click('tab',1);await p.selectOption('.select select',{label:'Gözlükler'});
 await p.setViewportSize({width:320,height:750});
 await snap('igdir-mobile');
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await click('sticker');await take(1);
 console.log('Kit, black acetate, favorites and sticker OK');
 for(const ios of [false,true]){
  const mob=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:375,height:710},userAgent:ios?'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)':'Mozilla/5.0 (Linux; Android 15)'});
  mob.setDefaultTimeout(4000);
  if(ios)await mob.addInitScript(()=>{
   navigator.canShare=()=>true;
   navigator.share=async data=>{window.shared=data.files[0].name;throw new DOMException('Cancelled','AbortError')};
  });
  await mob.goto(url);
  await mob.waitForSelector('.tile');await mob.click('[data-act=sticker]');
  assert.equal(await mob.locator('#openWeb').count(),0);
  assert.equal(await mob.isChecked('#removeBG'),false);
  assert.doesNotMatch(await mob.innerText('#modal'),/webp|png|512/i);
  await mob.screenshot({path:ios?'qa/iphone-guide.png':'qa/android-guide.png'});
  if(ios){
   await mob.click('#savePicture');assert.equal(await mob.evaluate(()=>window.shared),'catmoji-sticker.png');
   assert.match(await mob.innerText('.saveHint'),/basılı/);
  }
  await mob.close();
 }
 assert.deepEqual(errors,[]);
 console.log('OK');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
