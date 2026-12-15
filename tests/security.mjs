import assert from 'node:assert/strict';
import {boundedBody,imageOK} from '../functions/lib/security.js';
import {onRequest as publish} from '../functions/api/publish.js';
import {onRequest as history} from '../functions/api/history.js';
const url='https://metoo-baby.pages.dev';
for(const [name,fn] of [['publish',publish],['history',history]]){
 const call=(method,headers={},body)=>fn({request:new Request(url+'/api/'+name,{method,headers,body}),env:{GITHUB_TOKEN:'test'}});
 let r=await call('GET');assert.equal(r.status,405);assert.equal(r.headers.get('Allow'),'POST');
 r=await call('POST',{Origin:url},'x');assert.equal(r.status,401);assert.equal(r.headers.get('Cache-Control'),'no-store');
 r=await call('POST',{Origin:'https://example.com'},'x');assert.equal(r.status,403);
 globalThis.fetch=async()=>Response.json({}, {status:401});r=await call('POST',{Origin:url,Authorization:'Bearer invalid'},'x');assert.equal(r.status,401);
 globalThis.fetch=async()=>Response.json({id:'other'});r=await call('POST',{Origin:url,Authorization:'Bearer valid'},'x');assert.equal(r.status,403);
 globalThis.fetch=async()=>Response.json({id:'0102ecae-fb7d-45f8-9d0d-0722c46999db'});r=await call('POST',{Origin:url,Authorization:'Bearer valid'},'x');assert.equal(r.status,415);
}
await assert.rejects(boundedBody(new Request(url,{method:'POST',body:'12345',headers:{'Content-Type':'application/json'}}),4,/application\/json/),{status:413});
assert.equal(await (await boundedBody(new Request(url,{method:'POST',body:'{}',headers:{'Content-Type':'application/json'}}),4,/application\/json/)).text(),'{}');
assert.equal(imageOK('img/nuevos/a.webp',new TextEncoder().encode('RIFF0000WEBPfake')),false);
console.log('Pruebas locales de seguridad superadas.');
