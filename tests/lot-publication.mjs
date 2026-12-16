import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash, webcrypto } from 'node:crypto';
import vm from 'node:vm';
const ROOT=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,ROOT),'utf8');
const moduleURL=source=>'data:text/javascript;base64,'+Buffer.from(source).toString('base64');
if(!globalThis.crypto)globalThis.crypto=webcrypto;
const security=moduleURL(await read('functions/lib/security.js'));
const source=(await read('functions/api/publish.js')).replace("'../lib/security.js'",JSON.stringify(security));
// Mock only the waiting period; the production function still performs one delay per write.
const timerCalls=[];
globalThis.__metooTestTimers=timerCalls;
const {onRequest}=await import(moduleURL('const setTimeout=(callback,ms)=>{globalThis.__metooTestTimers.push(ms);queueMicrotask(callback);};\n'+source));
const browser={document:{addEventListener(){}},window:{},FormData,Blob,Date,Set,Map,Error};
vm.createContext(browser);
vm.runInContext(await read('js/crud.js')+'\nthis.publisher=MetooBatchPublisher;',browser);
vm.runInContext(await read('js/import.js'),browser);
const client=browser.publisher;
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAGUlEQVR4nGN8ljKNgRTARJLqUQ2jGoaUBgDu6wIAoaQ7PAAAAABJRU5ErkJggg==','base64');
const WEBP=Buffer.from('UklGRjQAAABXRUJQVlA4ICgAAABwAQCdASoQABAAAUAmJaACdAFAAAD+4i78H/1wH//OA//5wH8NQAAA','base64');
const origin='https://metoo-baby.pages.dev', uid='0102ecae-fb7d-45f8-9d0d-0722c46999db', other='d870e14c-f552-4811-9130-b5e274fe4437';
const H=x=>createHash('sha256').update(x).digest('hex');
const gitSha=x=>createHash('sha1').update(x).digest('hex');
const repo='/repos/LordOopss/Metoo';
let passed=0;
function ok(name){passed++;console.log('OK',name);}
function setup(){
 let user=uid,seq=0,head=gitSha('head'),headTree=gitSha('tree'),catalog='const TIENDA_CONFIG = {};\nconst MODELOS_AGOTADOS = [];\nconst METOO_LAST_ID = 0;\nconst PRODUCTOS = [];\n';
 const initHash=gitSha(catalog),blobs=new Map([[initHash,catalog]]);
 let refs=0,commits=0,trees=0,uploads=0,failed=false,failedFinal=false,conflict=false;
 const commitTrees=new Map([[head,headTree]]);
 const treeMap=new Map([[headTree,[{path:'productos.js',sha:initHash,type:'blob'}]]]);
 let requestCounts=[];
 const newSHA=tag=>gitSha(tag+':'+(++seq));
 globalThis.fetch=async (input,opts={})=>{
   const u=new URL(input),path=u.pathname,method=opts.method||'GET';
   requestCounts.push([u.hostname,path,method]);
   if(u.hostname.endsWith('supabase.co')){
     if(path.includes('/auth/'))return Response.json({id:user});
     if(path.includes('store_state'))return Response.json([{agotados_ids:[2]}]);
   }
   const pp=path.slice(repo.length),body=opts.body?JSON.parse(opts.body):{};
   if(pp==='/git/ref/heads/main')return Response.json({object:{sha:head}});
   if(pp.startsWith('/git/commits/')&&method==='GET')return Response.json({tree:{sha:commitTrees.get(pp.split('/').at(-1))}});
   if(pp.startsWith('/git/trees/')&&method==='GET')return Response.json({tree:treeMap.get(pp.split('/').at(-1)),truncated:false});
   if(pp.startsWith('/git/blobs/')&&method==='GET')return Response.json({content:Buffer.from(blobs.get(pp.split('/').at(-1))).toString('base64')});
   if(pp==='/git/blobs'&&method==='POST'){
     if(failed){failed=false;return Response.json({message:'simulated failure'},{status:503});}
     uploads++;const content=Buffer.from(body.content,'base64'),sha=gitSha(content);blobs.set(sha,content);return Response.json({sha});
   }
   if(pp==='/git/trees'&&method==='POST'){
     if(conflict){conflict=false;return Response.json({message:'conflict'},{status:409});}
     trees++;const sha=newSHA('tree'),next=new Map(treeMap.get(body.base_tree).map(f=>[f.path,f]));
     for(const f of body.tree){
       let blob=f.sha;if(f.content!==undefined){blob=gitSha(f.content);blobs.set(blob,f.content);}
       if(!blobs.has(blob))return Response.json({message:'missing blob'},{status:422});
       next.set(f.path,{path:f.path,sha:blob,type:'blob'});
     }
     treeMap.set(sha,[...next.values()]);return Response.json({sha});
   }
   if(pp==='/git/commits'&&method==='POST'){commits++;const sha=newSHA('commit');commitTrees.set(sha,body.tree);return Response.json({sha});}
   if(pp==='/git/refs/heads/main'&&method==='PATCH'){
     assert.equal(body.force,false);refs++;head=body.sha;headTree=commitTrees.get(head);catalog=blobs.get(treeMap.get(headTree).find(f=>f.path==='productos.js').sha);
     return Response.json({object:{sha:head}});
   }
   throw Error('Unmocked '+method+' '+u);
 };
 const request=async(form,{auth=true,requestOrigin=origin}={})=>onRequest({request:new Request(origin+'/api/publish',{method:'POST',headers:{Origin:requestOrigin,...(auth?{Authorization:'Bearer test'}:{})},body:form}),env:{GITHUB_TOKEN:'mock-token'}});
 const post=async(form)=>{
   const r=await request(form);const data=await r.json();
   if(!r.ok||!data.ok)throw Object.assign(Error(data.error),{status:r.status});
   if(failedFinal&&JSON.parse(form.get('manifest')).action==='finalize'){failedFinal=false;throw Error('Simulated network loss after commit');}
   return data;
 };
 return {request,post,hash:H(JSON.stringify([[],0])),get state(){return {head,refs,commits,trees,uploads,catalog,requestCounts};},failOne(){failed=true;},loseFinal(){failedFinal=true;},conflict(){conflict=true;},user(x){user=x;}};
}
function draft(n,base){
 const rows=[],entries=[],photos=new Map();
 for(let i=1;i<=n;i++){
   const path='img/nuevos/'+String(i).padStart(8,'0')+'-0000-4000-8000-000000000000.png';
   rows.push({id:i,codigo:'TEST-'+i,nombre:'Juguete '+i,seccion:'jugueteria',categoria:'Pruebas',precio:i*1000,imagen:path,descripcion:'Descripción',especificaciones:'Specs',disponible:true});
   const original=new Blob([PNG],{type:'image/png'}),thumb=new Blob([WEBP],{type:'image/webp'}),detail=new Blob([WEBP],{type:'image/webp'});
   photos.set(path,{original,thumb:{blob:thumb},detail:{blob:detail}});
   entries.push([path,original],[path.replace('img/','img-webp/')+'.webp',thumb],[path.replace('img/','img-detail/')+'.webp',detail]);
 }
 return {manifest:{base,rows,high:n},entries,photos};
}
function form(action,base,extra={},entries=[]){const f=new FormData();f.append('manifest',JSON.stringify({action,base,...extra}));for(const [p,b] of entries)f.append('file:'+p,b);return f;}
const cache=()=>({receipts:[],finalAttempted:false});
const run=(s,d,c=cache())=>client.run({manifest:d.manifest,entries:d.entries,cache:c,post:s.post,progress:()=>{}});
for(const n of [0,1,10,27,50]){
 const s=setup(),d=draft(n,s.hash),before=s.state.head,c=cache(),timersBefore=timerCalls.length;
 let stages=0;const post=async f=>{const action=JSON.parse(f.get('manifest')).action;const r=await s.post(f);if(action==='stage'){stages++;assert.equal(s.state.head,before);assert.equal(s.state.refs,0);assert.equal(r.files, [...f.keys()].length-1);}return r;};
 const result=await client.run({manifest:d.manifest,entries:d.entries,cache:c,post,progress:()=>{}});
 assert.equal(result.ok,true);assert.equal(result.products,n);assert.equal(stages,Math.ceil(n*3/15));
 assert.equal(s.state.refs,n?1:0);assert.equal(s.state.commits,n?1:0);
 assert.equal(timerCalls.length-timersBefore,n?n*3+3:0);assert.ok(timerCalls.slice(timersBefore).every(ms=>ms>=1000));
 if(n)assert.match(s.state.catalog,/"id": 1/);
 if(n>=2)assert.match(s.state.catalog,/"disponible": false/);
 ok(n+' productos, publicación atómica');
}
{
 const s=setup(),d=draft(51,s.hash);
 assert.throws(()=>client.createBatches(d.entries),/50/);
 assert.throws(()=>client.entriesFor(d.manifest.rows,d.photos),/50/);ok('límite 51 fotos');
 const imp=browser.window.MetooImport;
 assert.throws(()=>imp.validate(Array.from({length:51},()=>({})),[],[],0,x=>x),/50/);ok('importador limita 51 referencias');
}
{
 const s=setup(),d=draft(27,s.hash),c=cache();
 let count=0;const post=async f=>{if(JSON.parse(f.get('manifest')).action==='stage'&&++count===3)s.failOne();return s.post(f);};
 await assert.rejects(client.run({manifest:d.manifest,entries:d.entries,cache:c,post,progress:()=>{}}));
 assert.equal(s.state.refs,0);assert.equal(c.receipts.length,2);assert.equal(s.state.uploads,30);
 const r=await run(s,d,c);assert.equal(r.products,27);assert.equal(s.state.refs,1);assert.equal(s.state.uploads,81);
 ok('fallo intermedio y reanudación, sin repetir lotes confirmados');
}
{
 const s=setup(),d=draft(27,s.hash),c=cache();s.loseFinal();
 await assert.rejects(run(s,d,c));assert.equal(s.state.refs,1);
 const r=await run(s,d,c);assert.equal(r.alreadyPublished,true);assert.equal(s.state.refs,1);assert.equal(s.state.commits,1);
 ok('respuesta final perdida; reintento idempotente');
}
{
 const s=setup(),d=draft(2,s.hash);
 const r=await s.post(form('stage',s.hash,{},d.entries));
 assert.equal(s.state.refs,0);
 const tok=r.receipt,altered=(tok[0]==='a'?'b':'a')+tok.slice(1);
 let x=await s.request(form('finalize',s.hash,{rows:d.manifest.rows,high:2,receipts:[altered]}));assert.equal(x.status,400);assert.equal(s.state.refs,0);ok('recibo alterado rechazado');
 s.user(other);x=await s.request(form('finalize',s.hash,{rows:d.manifest.rows,high:2,receipts:[tok]}));assert.equal(x.status,400);assert.equal(s.state.refs,0);s.user(uid);ok('recibo atado al usuario');
 x=await s.request(form('finalize',s.hash,{rows:d.manifest.rows,high:2,receipts:[]}));assert.equal(x.status,400);ok('variantes faltantes rechazadas');
 x=await s.request(form('stage',s.hash,{},[['../bad.png',new Blob([PNG])]]));assert.equal(x.status,400);ok('ruta no autorizada rechazada');
 x=await s.request(form('stage',s.hash,{},d.entries),{auth:false});assert.equal(x.status,401);
 x=await s.request(form('stage',s.hash,{},d.entries),{requestOrigin:'https://otro.example'});assert.equal(x.status,403);ok('autenticación y origen');
 x=await s.request(form('finalize','a'.repeat(64),{rows:d.manifest.rows,high:2,receipts:[tok]}));assert.equal(x.status,409);ok('base de catálogo desactualizada');
 assert.equal(s.state.refs,0);
}
{
 const s=setup(),d=draft(51,s.hash);let receipts=[];
 for(let i=0;i<d.entries.length;i+=15)receipts.push((await s.post(form('stage',s.hash,{},d.entries.slice(i,i+15)))).receipt);
 const r=await s.request(form('finalize',s.hash,{rows:d.manifest.rows,high:51,receipts}));
 assert.equal(r.status,413);assert.equal(s.state.refs,0);ok('servidor impide publicar 51 fotos');
}
{
 const s=setup(),d=draft(1,s.hash);const f=new FormData();f.append('manifest',JSON.stringify(d.manifest));for(const [p,b] of d.entries)f.append('file:'+p,b);
 assert.equal((await s.post(f)).ok,true);assert.equal(s.state.refs,1);ok('compatibilidad cliente antiguo');
}
{
 const s=setup(),d=draft(1,s.hash),c=cache();s.conflict();await assert.rejects(run(s,d,c));assert.equal(s.state.refs,0);assert.equal(s.state.uploads,3);
 assert.equal((await run(s,d,c)).ok,true);assert.equal(s.state.uploads,3);assert.equal(s.state.refs,1);ok('conflicto de GitHub conserva lotes');
}
{
 const blob=n=>({size:n});const b=client.createBatches([['x',blob(4*1024*1024)],['y',blob(4*1024*1024)],['z',blob(20*1024*1024)],['w',blob(1)]]);
 assert.equal(b.length,4);assert.throws(()=>client.createBatches([['x',blob(20*1024*1024+1)]]));ok('lotes ajustados por peso');
}
console.log(passed+' pruebas superadas.');
