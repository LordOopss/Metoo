import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {DatabaseSync} from 'node:sqlite';
import helpers from '../js/metoo-ai.js';
import {onRequest,cleanSuggestion,extractModelText,parseModelFields,categoriesOK,reserve,MODEL} from '../functions/api/ai.js';
const {rows,high}=vm.runInNewContext(fs.readFileSync(new URL('../productos.js',import.meta.url),'utf8')+'\n({rows:PRODUCTOS,high:METOO_LAST_ID})');
const cats=helpers.categories(rows);
const fixtures=JSON.parse(fs.readFileSync(new URL('./ai-fixtures.json',import.meta.url),'utf8'));
const payload={action:'analyze',categories:cats,image:'data:image/jpeg;base64,'+fixtures.test};
const original=JSON.stringify(rows);
assert.equal(helpers.nextCode(rows,high,'toy'),'JUG-'+String(Math.max(...rows.filter(p=>/^JUG-\d+$/.test(p.codigo)).map(p=>Number(p.codigo.slice(4))),272)+1).padStart(3,'0'));
if(high===428&&rows.length===428&&rows.some(p=>p.codigo==='132')&&rows.some(p=>p.codigo==='REF-24')){assert.equal(helpers.nextCode(rows,high,'reborn'),'133');assert.equal(helpers.nextCode(rows,high,'interactive'),'REF-25');}
assert.equal(helpers.nextCode(rows,high+2,'toy'),'JUG-'+String(Math.max(272+high+2-428,...rows.filter(p=>/^JUG-\d+$/.test(p.codigo)).map(p=>Number(p.codigo.slice(4))))+1).padStart(3,'0'));
assert.equal(helpers.dollName('REF-25','interactive'),'Muñeca Interactiva Ref. #25');
const existing=rows.find(p=>p.seccion==='jugueteria');assert(existing);assert(helpers.duplicates(existing,[existing]).some(x=>x.product.id===existing.id));
assert(!helpers.duplicates(existing,[existing],existing.id).length);
assert(helpers.duplicates({nombre:'Hot Wheels Monster Trucks Mega Wrex',seccion:'jugueteria'},[{id:1,nombre:'Hot Wheels Monster Trucks Mega-Wrex.',seccion:'jugueteria'}]).length);
assert(!helpers.validateDraft({seccion:'jugueteria',codigo:'NEW',nombre:'<script>',categoria:'Juegos',descripcion:'',especificaciones:''}));
const cat=cats.find(c=>c.seccion==='jugueteria').categoria;
const reply={seccion:'jugueteria',categoria:cat,confianza_categoria:'alta',nombre:'Cocina de juguete',descripcion:'Cocina de juguete en tonos rosados.',especificaciones:'Tonos rosados',precio:999,id:999,codigo:'MAL'};
assert.deepEqual(cleanSuggestion(JSON.stringify(reply),cats),{seccion:reply.seccion,categoria:cat,nombre:reply.nombre,descripcion:reply.descripcion,especificaciones:reply.especificaciones,empaque:[],tipo_visible:'',confianza_categoria:'alta'});
assert.equal(cleanSuggestion(JSON.stringify({...reply,categoria:'inventada'}),cats).categoria,'');
assert.equal(cleanSuggestion(JSON.stringify({...reply,seccion:'munecas',categoria:'30 cm • Silicona'}),cats).categoria,'');
assert.equal(cleanSuggestion(JSON.stringify({...reply,descripcion:'Incluye 20 piezas',especificaciones:'Silicona'}),cats).descripcion,'');
assert.equal(cleanSuggestion(JSON.stringify({...reply,especificaciones:'Silicona'}),cats).especificaciones,'');
assert.throws(()=>cleanSuggestion('not JSON',cats),{status:502});
assert.throws(()=>categoriesOK([{seccion:'x',categoria:'Y'}]),{status:400});
// v1.2: known production-response wrappers, visual-only claims, packaging and catalogue refinement.
for(const wrapped of [JSON.stringify(reply),{response:JSON.stringify(reply)},{result:{response:JSON.stringify(reply)}},{choices:[{message:{content:JSON.stringify(reply)}}]},{response:reply},{choices:[{message:{content:[{type:'text',text:JSON.stringify(reply)}]}}]}]){
 assert.equal(cleanSuggestion(extractModelText(wrapped),cats).nombre,reply.nombre);
}
assert.equal(extractModelText(null),'');
assert.equal(cleanSuggestion(JSON.stringify({...reply,confianza_categoria:'baja'}),cats).categoria,'');
const visual={...reply,descripcion:'Juguete de colores rosados. Incluye 20 piezas y luces.',especificaciones:'Tonos rosados • Silicona • Orejas grandes',rasgos:['Orejas grandes','200 sonidos'],empaque:['Furby Vibes','200+','<script>'],precio:10000};
const safe=cleanSuggestion(JSON.stringify(visual),cats);
assert.equal(safe.descripcion,'Juguete de colores rosados.');
assert.equal(safe.especificaciones,'Tonos rosados • Orejas grandes');
assert.deepEqual(safe.empaque,['Furby Vibes','200+']);
for(const k of ['precio','id','codigo','disponible'])assert(!Object.hasOwn(safe,k));
const fallback=cleanSuggestion(JSON.stringify({...reply,descripcion:'Incluye 20 piezas',especificaciones:'Silicona',tipo_visible:'Juguete de mascota',rasgos:['Orejas grandes','Tonos rosados']}),cats);
assert.equal(fallback.descripcion,'Juguete de mascota · Orejas grandes • Tonos rosados.');
assert.equal(cleanSuggestion(JSON.stringify({...reply,descripcion:'Incluye 20 piezas',especificaciones:'Silicona'}),cats).descripcion,'');
const realFurby=rows.find(p=>/furby interactive toy/i.test(p.nombre));
const sample=realFurby?[realFurby]:[{id:10,codigo:'JUG-100',seccion:'jugueteria',nombre:'Furby interactive toy',categoria:'Mascotas Interactivas'}];
const data=[...sample,{id:999,codigo:'JUG-999',seccion:'jugueteria',nombre:'Cochecito para muñecas',categoria:'Accesorios y Cochecitos'}];
const furby=helpers.refineSuggestion({seccion:'jugueteria',nombre:'Furby Vibes',categoria:'Accesorios y Cochecitos',confianza_categoria:'alta',descripcion:'Tonos rosados.',especificaciones:'',empaque:['Furby Vibes']},data);
assert.equal(furby.categoria,sample[0].categoria);
assert.equal(furby.related[0].codigo,sample[0].codigo);
assert.equal(furby.descripcion,'Tonos rosados.');
assert(!Object.hasOwn(furby,'precio'));
const conflicting=[...data,{...sample[0],id:1000,codigo:'JUG-1000',nombre:'Furby edición adicional',categoria:'Otra categoría'}];
assert.equal(helpers.refineSuggestion(furby,conflicting).categoria,'');
assert.equal(helpers.refineSuggestion({...furby,nombre:'Funda para Furby',categoria:'',confianza_categoria:'baja'},data).categoria,'');
assert.equal(helpers.refineSuggestion({...furby,nombre:'Producto desconocido',categoria:'',confianza_categoria:'baja'},data).categoria,'');
assert.equal(helpers.refineSuggestion({...furby,seccion:'munecas',categoria:'30 cm • Silicona'},data).categoria,'');
const kitchenData=[...data,{id:88,codigo:'JUG-088',nombre:'Set de cocina',seccion:'jugueteria',categoria:'Cocinas y Hogar'}];
assert.equal(helpers.refineSuggestion({...furby,nombre:'Juego rosa',tipo_visible:'Cocina de juguete',categoria:'Accesorios y Cochecitos'},kitchenData).categoria,'Cocinas y Hogar');

// v1.2.1: concise labelled text, Markdown labels and incomplete structured answers.
const lines=[
 'NOMBRE: Furby Vibes','SECCION: Juguetería','TIPO: Juguete de mascota',
 'CATEGORIA: '+cat,'CONFIANZA: alta',
 'DESCRIPCION: Juguete de tonos rosados con orejas grandes. Tiene 200 sonidos.',
 'RASGOS: Orejas grandes | Tonos rosados | Baterías',
 'EMPAQUE: Furby Vibes | 200+ | <script>','FIN'
].join('\n');
const lineResult=cleanSuggestion(lines,cats);
assert.equal(lineResult.nombre,'Furby Vibes');
assert.equal(lineResult.seccion,'jugueteria');
assert.equal(lineResult.categoria,cat);
assert.equal(lineResult.descripcion,'Juguete de tonos rosados con orejas grandes.');
assert.equal(lineResult.especificaciones,'Orejas grandes • Tonos rosados');
assert.deepEqual(lineResult.empaque,['Furby Vibes','200+']);
assert.equal(cleanSuggestion('**Nombre:** Furby Vibes\n- **Sección:** Juguetería\n**Rasgos:** Tonos rosados',cats).nombre,'Furby Vibes');
assert.equal(cleanSuggestion('NOMBRE: Juguete de mascota\nSECCION: ',cats).seccion,'');
assert.equal(cleanSuggestion('NOMBRE: Juguete de mascota\nSECCION: \nRASGOS: Orejas grandes',cats).descripcion,'Producto · Orejas grandes.');
assert.equal(cleanSuggestion('NOMBRE: Furby Vibes\nSECCION: jugueteria\nCATEGORIA: '+cat+'\nCONFIANZA: baja',cats).categoria,'');
const cut='{"seccion":"jugueteria","nombre":"Furby Vibes","rasgos":["Orejas grandes"],"descripcion":"Tonos ros';
assert.equal(cleanSuggestion(cut,cats).nombre,'Furby Vibes');
assert.equal(cleanSuggestion(cut,cats).descripcion,'Juguete · Orejas grandes.');
assert.equal(parseModelFields(cut).descripcion,undefined);
assert.throws(()=>cleanSuggestion('{"seccion":"jugueteria","nombre":"Furby Vi',cats),{status:502});
assert.throws(()=>cleanSuggestion('NOMBRE: N/A\nSECCION: jugueteria',cats),{status:502});
assert.throws(()=>cleanSuggestion('NOMBRE: <img src=x>\nSECCION: jugueteria',cats),{status:502});
assert.throws(()=>cleanSuggestion('No puedo reconocer la imagen.',cats),{status:502});
assert.throws(()=>cleanSuggestion('NOMBRE: X\n'+ 'x'.repeat(4000),cats),{status:502});
const extra=cleanSuggestion('NOMBRE: Furby Vibes\nSECCION: jugueteria\nPRECIO: 99999\nCODIGO: HACK\nDISPONIBLE: true',cats);
for(const k of ['precio','codigo','disponible','id'])assert(!Object.hasOwn(extra,k));
const sqlite=new DatabaseSync(':memory:');sqlite.exec(fs.readFileSync(new URL('../sql/metoo-ai-d1.sql',import.meta.url),'utf8'));
const db={prepare(sql){return{bind(...args){return{first:async()=>sqlite.prepare(sql).get(...args)}}}}};
for(let n=0;n<20;n++){sqlite.exec('UPDATE metoo_ai_quota SET last=0');assert.equal(await reserve(db),19-n);}
sqlite.exec('UPDATE metoo_ai_quota SET last=0');await assert.rejects(reserve(db),{status:429});
sqlite.exec("UPDATE metoo_ai_quota SET day='2000-01-01',last=0");assert.equal(await reserve(db),19);await assert.rejects(reserve(db),{status:429});
const origin='https://metoo-baby.pages.dev';
const owner='0102ecae-fb7d-45f8-9d0d-0722c46999db',mom='d870e14c-f552-4811-9130-b5e274fe4437';
let identity=owner,authStatus=200,modelCalls=0,failModel=false;
globalThis.fetch=async(url,options)=>{assert(url.endsWith('/auth/v1/user'));assert(options.headers.Authorization.startsWith('Bearer '));return Response.json({id:identity},{status:authStatus});};
const env={METOO_AI_ENABLED:'true',METOO_AI_DB:db,METOO_AI:{async run(model,args){modelCalls++;assert.equal(model,MODEL);if(failModel)throw Error('SECRET');if(args.prompt==='agree')return {response:'OK'};assert.equal(args.max_tokens,384);assert(args.image.startsWith('data:image/jpeg;base64,'));assert.equal(args.stream,false);assert(args.messages[0].content.includes('empaque'));return {choices:[{message:{content:lines}}]};}}};
const headers={Origin:origin,Authorization:'Bearer session','Content-Type':'application/json'};
const call=(body=payload,h=headers,e=env,method='POST')=>onRequest({request:new Request(origin+'/api/ai',{method,headers:h,body:method==='POST'?JSON.stringify(body):undefined}),env:e});
assert.equal((await call(null,{},env,'GET')).status,405);
assert.equal((await call(payload,{...headers,Origin:'https://other.test'})).status,403);
assert.equal((await call(payload,{...headers,Authorization:''})).status,401);
assert.equal((await call(payload,headers,{})).status,503);
authStatus=401;assert.equal((await call()).status,401);authStatus=200;
identity='someone';assert.equal((await call()).status,403);
identity=mom;assert.equal((await call({action:'agree',confirm:true})).status,403);
assert.equal((await call({...payload,image:'data:image/jpeg;base64,AAAA'})).status,400);
assert.equal((await call({...payload,image:'data:image/jpeg;base64,'+fixtures.large})).status,400);
assert.equal((await call({...payload,image:'https://example.com/x.jpg'})).status,400);
assert.equal((await call({...payload,image:'x'.repeat(450*1024)})).status,413);
assert.equal(modelCalls,0);
sqlite.exec('UPDATE metoo_ai_quota SET used=0,last=0');
let r=await call();assert.equal(r.status,200);assert.equal(r.headers.get('Cache-Control'),'no-store');const analysis=await r.json();assert.equal(analysis.remaining,19);assert.equal(analysis.suggestion.nombre,'Furby Vibes');
assert.equal((await call()).status,429);assert.equal(modelCalls,1);
sqlite.exec('UPDATE metoo_ai_quota SET last=0');identity=owner;r=await call({action:'agree',confirm:true});assert.equal(r.status,200);
sqlite.exec('UPDATE metoo_ai_quota SET last=0');failModel=true;r=await call();assert.equal(r.status,503);assert(!JSON.stringify(await r.json()).includes('SECRET'));assert.equal(sqlite.prepare('SELECT used FROM metoo_ai_quota').get().used,3);
assert.equal(JSON.stringify(rows),original);
console.log('Metoo AI: pruebas de catálogo, códigos, duplicados, validación, ambos administradores y cuota SQLite superadas.');
