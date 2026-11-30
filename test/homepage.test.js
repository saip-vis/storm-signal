import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {serveHomepage} from '../src/homepage.js';
function response(){return {status:null,headers:null,body:null,writeHead(status,headers){this.status=status;this.headers=headers;},end(body){this.body=body;}};}
test('homepage serves only its own assets and leaves map, game and APIs to their handlers',async t=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'storm-home-'));t.after(()=>rm(root,{recursive:true,force:true}));await writeFile(path.join(root,'index.html'),'<h1>Storm Signal</h1>');await mkdir(path.join(root,'assets'));await writeFile(path.join(root,'assets','main.js'),'export const home=true;');
 for(const [url,type] of [['/','text/html'],['/home/assets/main.js','application/javascript']]){const res=response();assert.equal(await serveHomepage({method:'GET'},res,new URL(url,'http://localhost'),root),true);assert.equal(res.status,200);assert.ok(res.headers['content-type'].startsWith(type));}
 for(const url of ['/map/','/dragonfly/','/api/region'])assert.equal(await serveHomepage({method:'GET'},response(),new URL(url,'http://localhost'),root),false);
 const rejected=response();await serveHomepage({method:'GET'},rejected,new URL('/home/..%2Fsecret','http://localhost'),root);assert.equal(rejected.status,404);
 const head=response();await serveHomepage({method:'HEAD'},head,new URL('/','http://localhost'),root);assert.equal(head.status,200);assert.equal(head.body,undefined);
});
test('landing reveals the real Richardson map and provides the bundled game route',async()=>{
 const main=await readFile(new URL('../landing/src/main.js',import.meta.url),'utf8'),arrival=await readFile(new URL('../landing/src/arrival.js',import.meta.url),'utf8');
 assert.ok(main.includes("location.assign('/map/')"));assert.ok(main.includes("location.assign('/map/?flight=1')"));assert.ok(arrival.includes(".src='/map/?intro=1'"));assert.ok(arrival.includes("if(next==='network')"));assert.ok(!arrival.includes('United States'));assert.ok(!arrival.includes('us-states.json'));
});
