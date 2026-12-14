import {readFileSync as read,writeFileSync as write,readdirSync,mkdirSync,lstatSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const text = f => read(f,'utf8').replace(/\r\n?/g,'\n');
const image = f => f.startsWith('teams/')
 ? 'data:image/png;base64,'+read('assets/'+f+'.png').toString('base64')
 : 'data:image/webp;base64,'+read('assets/web/'+f+'.webp').toString('base64');
const teams=['10484','11282','114','120','12382','126','141','1467','152','2293','2832','36','37951','39722','449','45468','6890','7160','820','9935'];
const files = ['cats','normal','babies','hair','long','props','garden','scenes',...teams.map(id=>'teams/'+id)];
const sources = Object.fromEntries(files.map(f=>[f.split('/').pop(),image(f)]));
const html = text('src/editor.html')
 .replace('/*STYLES*/',()=>text('src/style.css').replace('NUNITO_URL','data:font/ttf;base64,'+read('assets/nunito.ttf').toString('base64')))
 .replace('/*IMAGES*/',()=>JSON.stringify(sources))
 .replace('/*APP*/',()=>['icons','items','shirt','render','validation','app'].map(f=>text('src/'+f+'.js')).join('\n'))
 .replace('<!--FONT_LICENSE-->',()=> '<!--\n'+text('LICENSE')+'\nNunito\n'+text('assets/OFL.txt')+'\n-->');
const inline=tag=>html.split('<'+tag+'>')[1].split('</'+tag+'>')[0];
const hash=tag=>createHash('sha256').update(inline(tag)).digest('base64');
new Script(inline('script'));
const headers=text('src/headers.txt').replace('SCRIPT_HASH',hash('script')).replace('STYLE_HASH',hash('style'));
if(headers.split('\n').some(line=>line.length>2000))throw Error('Pages başlık sınırı aşıldı.');
const output={
 'index.html':html,
 '404.html':'<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Catmoji</title><h1>Sayfa bulunamadı</h1><a href="/">Catmoji’ye dön</a></html>',
 '_headers':headers
};
mkdirSync('dist',{recursive:true});
if(!lstatSync('dist').isDirectory()||readdirSync('dist',{withFileTypes:true}).some(f=>!f.isFile()||!Object.hasOwn(output,f.name))){
 throw Error('dist içinde beklenmeyen dosya var. Yayın durduruldu.');
}
for(const [name,content] of Object.entries(output)){
 const size=Buffer.byteLength(content);
 if(size>25*1024*1024)throw Error('Pages dosya boyutu sınırı aşıldı.');
 write('dist/'+name,content);
 console.log(name,size,'bytes');
}
write('index.html',html);

// Vercel Build Output API v3. Reuse the hashes of the exact bytes served on Pages.
if(process.argv.includes('--vercel')){
 const folder='.vercel/output';
 const staticDir=folder+'/static';
 mkdirSync(staticDir,{recursive:true});
 const checkDir=(path,allowed)=>{
  if(!lstatSync(path).isDirectory()||readdirSync(path).some(name=>!allowed.includes(name)))
   throw Error('Unexpected Vercel output in '+path);
 };
 checkDir(folder,['config.json','static']);
 checkDir(staticDir,['index.html','404.html']);
 // Vercel otherwise serves static files with a wildcard CORS header.
 const responseHeaders={'Access-Control-Allow-Origin':'https://catmoji-tr.vercel.app'};
 for(const line of headers.trim().split('\n').slice(1)){
  const field=line.trim();
  if(field==='! Access-Control-Allow-Origin')continue;
  const colon=field.indexOf(':');
  if(colon<1)throw Error('Invalid HTTP header');
  responseHeaders[field.slice(0,colon)]=field.slice(colon+1).trim();
 }
 const routes=[
  {src:'/(.*)',headers:responseHeaders,continue:true},
  {src:'/',dest:'/index.html'},
  {handle:'filesystem'},
  {src:'/(.*)',dest:'/404.html',status:404}
 ];
 write(folder+'/config.json',JSON.stringify({version:3,routes},null,2));
 for(const name of ['index.html','404.html'])write(staticDir+'/'+name,output[name]);
}
