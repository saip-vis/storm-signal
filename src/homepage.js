import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const directory=fileURLToPath(new URL('../dist/home/',import.meta.url));
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.ttf':'font/ttf','.woff2':'font/woff2'};
export async function serveHomepage(req,res,url,root=directory){
 if(req.method!=='GET'&&req.method!=='HEAD')return false;
 if(url.pathname!=='/'&&!url.pathname.startsWith('/home/'))return false;
 let name;
 try{name=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice('/home/'.length));}catch{res.writeHead(400);res.end('Invalid asset path');return true;}
 const file=path.resolve(root,name),relative=path.relative(root,file);
 if(!relative||relative.startsWith('..')||path.isAbsolute(relative)||name.includes('\0')){res.writeHead(404);res.end('Not found');return true;}
 try{const body=await readFile(file);res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream','cache-control':name==='index.html'?'no-store':'public, max-age=3600'});res.end(req.method==='HEAD'?undefined:body);}
 catch(error){const missingHome=name==='index.html'&&error.code==='ENOENT';res.writeHead(missingHome?503:404,{'content-type':'text/plain'});res.end(missingHome?'Homepage has not been built. Run npm run build:home, then restart.':'Not found');}
 return true;
}
