// Local preview of the two public documents and the Pages wildcard header rule.
const http=require('node:http'),fs=require('node:fs');
const headers={'Content-Type':'text/html; charset=utf-8'};
for(const line of fs.readFileSync('dist/_headers','utf8').split(/\r?\n/)){
 const i=line.indexOf(':');
 if(i>0)headers[line.slice(0,i).trim()]=line.slice(i+1).trim();
}
const index=fs.readFileSync('dist/index.html'),missing=fs.readFileSync('dist/404.html');
const server=http.createServer((req,res)=>{
 const path=req.url.split('?')[0];
 const home=path==='/'||path==='/index.html';
 const allowed=['GET','HEAD'].includes(req.method);
 const body=home&&allowed?index:missing;
 res.writeHead(allowed?(home?200:404):405,{...headers,'Content-Length':body.length});
 res.end(req.method==='HEAD'?undefined:body);
});
if(require.main===module)server.listen(4175,'127.0.0.1',()=>console.log('http://127.0.0.1:4175/'));
module.exports=server;
