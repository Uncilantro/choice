import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,cp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';

test('isolated server: assets, configuration, API boundaries and hot reload',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'joyce-test-'));
 let child;
 t.after(async()=>{if(child&&child.exitCode===null){const done=once(child,'exit');child.kill();await done;}await rm(dir,{recursive:true,force:true});});
 await cp(new URL('../server.mjs',import.meta.url),join(dir,'server.mjs'));
 await cp(new URL('../generation.mjs',import.meta.url),join(dir,'generation.mjs'));
 await cp(new URL('../public',import.meta.url),join(dir,'public'),{recursive:true});
 child=spawn(process.execPath,['server.mjs'],{cwd:dir,env:{...process.env,PORT:'0',DEEPSEEK_API_KEY:'',ZHIHU_ACCESS_SECRET:'',ZHIHU_CLI_PATH:''},stdio:['ignore','pipe','pipe']});
 const base=await new Promise((resolve,reject)=>{let output='';const timer=setTimeout(()=>reject(Error('server startup timeout')),10000);child.stdout.on('data',b=>{output+=b;const match=output.match(/http:\/\/localhost:\d+/);if(match){clearTimeout(timer);resolve(match[0]);}});child.once('error',e=>{clearTimeout(timer);reject(e);});child.once('exit',code=>{clearTimeout(timer);reject(Error('server exited '+code));});});
 const page=await fetch(base);assert.equal(page.status,200);assert.ok((await page.text()).includes('/label.js'));assert.ok(page.headers.get('content-security-policy').includes("frame-ancestors 'none'"));
 for(const asset of ['/style.css','/neo.css','/motion.css','/advice.css','/refinements.css','/journey.css','/app.js','/community.js','/label.js'])assert.equal((await fetch(base+asset)).status,200);
 for(const asset of ['joyce-directional-v1.png','joyce-walker.png','joyce-walk-cycle.png','choice-landscape-v1.png','choice-landscape-v2.png','choice-landscape-v3.png']){const response=await fetch(base+'/assets/'+asset);assert.equal(response.status,200);assert.equal(response.headers.get('content-type'),'image/png');assert.ok((await response.arrayBuffer()).byteLength>0);}
 assert.equal((await fetch(base+'/assets/.pet-image-generation-state.json')).status,404);
 for(const asset of ['journey-map.svg','choice-mark.svg?v=2','choice-archive.svg']){const map=await fetch(base+'/assets/'+asset);assert.equal(map.status,200);assert.equal(map.headers.get('content-type'),'image/svg+xml');assert.ok((await map.text()).includes('<svg'));}
 assert.deepEqual(await(await fetch(base+'/api/config')).json(),{generation:false,search:false});
 const post=(path,data,headers={})=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(data)});
 assert.equal((await post('/api/search',{query:''})).status,400);
 assert.equal((await post('/api/generate',{question:'选择',options:['升学','就业']})).status,503);
 assert.equal((await post('/api/generate',{}, {Origin:'https://outside.example'})).status,403);
 assert.equal((await fetch(base+'/.env')).status,404);
 await writeFile(join(dir,'.env'),'DEEPSEEK_API_KEY=test-placeholder-not-a-secret\n');
 assert.equal((await(await fetch(base+'/api/config')).json()).generation,true);
 // This malformed request is rejected before any external model call.
 assert.equal((await post('/api/generate',{question:'',options:['one']})).status,400);
 await writeFile(join(dir,'.env'),'DEEPSEEK_API_KEY=\n');
 assert.equal((await(await fetch(base+'/api/config')).json()).generation,false);
});
