import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('dist');
const port=Number(process.env.PORT||4173);
const types={'.ics':'text/calendar','.ico':'image/x-icon','.webmanifest':'application/manifest+json','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.xml':'application/xml','.txt':'text/plain'};
http.createServer(async(req,res)=>{try{
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  const requestURL=new URL(req.url,'http://localhost');
  const pathname=decodeURIComponent(requestURL.pathname);
  if(pathname==='/__qa/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(await fs.readFile('tests/browser.html'));return;}
  const aliases=JSON.parse(await fs.readFile('data/redirects.json','utf8').catch(()=>'{}'));
  if(Object.hasOwn(aliases,pathname)){res.writeHead(301,{Location:aliases[pathname]+requestURL.search});res.end();return;}
  let file=path.resolve(root,'.'+pathname);
  if(!file.startsWith(root+path.sep)&&file!==root)throw new Error('Forbidden');
  let stat=await fs.stat(file);
  if(stat.isDirectory()){
    if(!pathname.endsWith('/')){res.writeHead(308,{Location:pathname+'/'+requestURL.search});res.end();return;}
    file=path.join(file,'index.html');
  }
  let content=await fs.readFile(file);
  // A local review must never contribute visits, impressions or conversions.
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'");
  // Development harness only: observe gtag commands without contacting Google.
  if(path.extname(file)==='.html'&&new URL(req.url,'http://localhost').searchParams.get('qa')==='1'){
    content=content.toString().replace('<head>',`<head><script>const nativeAppend=document.head.append.bind(document.head);document.head.append=(...nodes)=>{for(const node of nodes){if(node.tagName==='SCRIPT'&&node.src.startsWith('https://www.googletagmanager.com/gtag/js')){document.documentElement.dataset.gaLoads=String(Number(document.documentElement.dataset.gaLoads||0)+1);}else nativeAppend(node);}};</script>`);
  }
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(content);
}catch{res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});res.end(await fs.readFile(path.join(root,'404.html')).catch(()=>'Not found'));}
}).listen(port,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:'+port+'/ko/'));
