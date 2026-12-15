import {fail,json,boundedBody,methodNotAllowed,imageOK} from '../lib/security.js';
// Cloudflare Pages Function. No secret is sent to the browser.
const URL_SB='https://vyvchldlijadjivhfvft.supabase.co';
const KEY='sb_publishable_j_KJkzyw041wRUsTPvvf5w_CXjl7O5w';
const ADMINS=new Set(['0102ecae-fb7d-45f8-9d0d-0722c46999db','d870e14c-f552-4811-9130-b5e274fe4437']);
const MAX=20*1024*1024;
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase();
const pathOK=p=>typeof p==='string'&&/^img\/[\p{L}\p{N} _./()-]+\.(jpg|jpeg|png|webp)$/iu.test(p)&&p.split('/').every(x=>x&&x!=='.'&&x!=='..');
const variants=p=>[p,p.replace(/^img\//,'img-webp/')+'.webp',p.replace(/^img\//,'img-detail/')+'.webp'];
async function digest(s){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');}
function decode(s){return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));}
function parse(s){const read=n=>{const m=s.match(new RegExp('(?:^|\\n)const '+n+'\\s*=\\s*([\\s\\S]*?);(?=\\s*(?:const |$))'));if(!m)throw Error('Formato de catálogo no reconocido');return JSON.parse(m[1]);};const rows=read('PRODUCTOS');return {rows,config:read('TIENDA_CONFIG'),high:/\bconst METOO_LAST_ID\s*=/.test(s)?read('METOO_LAST_ID'):Math.max(0,...rows.map(p=>p.id))};}
function validRows(rows,high,old,restore=false){if(!Array.isArray(rows)||rows.length>9995||!Number.isInteger(high)||high<old.high||high>9995)fail(400,'IDs inválidos.');const ids=new Set(),codes=new Set(),oldIds=new Set(old.rows.map(p=>p.id));for(const p of rows){if(!p||Object.keys(p).some(k=>!['id','codigo','nombre','seccion','categoria','precio','imagen','descripcion','especificaciones','disponible'].includes(k))||!Number.isInteger(p.id)||p.id<1||p.id>high||ids.has(p.id)||(!restore&&!oldIds.has(p.id)&&p.id<=old.high)||!['munecas','jugueteria'].includes(p.seccion)||!Number.isSafeInteger(p.precio)||p.precio<0||!pathOK(p.imagen))fail(400,'Producto inválido o ID reutilizado.');for(const k of ['codigo','nombre','categoria','descripcion','especificaciones'])if(typeof p[k]!=='string'||p[k].length>10000||(/[<>]/.test(p[k])))fail(400,'Texto inválido.');if(!p.codigo.trim()||!p.nombre.trim()||!p.categoria.trim()||norm(p.categoria)==='todos'||codes.has(norm(p.codigo)))fail(400,'Código duplicado o campo vacío.');ids.add(p.id);codes.add(norm(p.codigo));}}
export async function onRequest({request,env}){if(request.method!=='POST')return methodNotAllowed();try{
 if(new URL(request.url).origin!=='https://metoo-baby.pages.dev'||request.headers.get('Origin')!=='https://metoo-baby.pages.dev')fail(403,'Origen no autorizado.');
 const auth=request.headers.get('Authorization');if(!auth?.startsWith('Bearer ')||auth.length>8192)fail(401,'Inicia sesión.');
 const u=await fetch(URL_SB+'/auth/v1/user',{headers:{apikey:KEY,Authorization:auth}});if(!u.ok)fail(u.status>=500||u.status===429?502:401,u.status>=500||u.status===429?'Autenticación temporalmente no disponible.':'Sesión inválida.');const user=await u.json();if(!ADMINS.has(user.id))fail(403,'Sin permisos.');
 if(!env.GITHUB_TOKEN)fail(503,'Publicación no configurada.');
 const raw=await (await boundedBody(request,4096,/^application\/json(?:;|$)/i)).text();let m;try{m=JSON.parse(raw);}catch{fail(400,'JSON inválido.');}
 if(!m||typeof m!=='object'||Array.isArray(m)||!['list','preview','restore'].includes(m.action))fail(400,'Acción inválida.');
 const gh=async(path,method='GET',body)=>{const r=await fetch('https://api.github.com/repos/LordOopss/Metoo'+path,{method,headers:{Authorization:'Bearer '+env.GITHUB_TOKEN,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'Metoo-History','Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});if(!r.ok)fail([409,422].includes(r.status)?409:502,'GitHub rechazó la operación ('+r.status+').');return r.json();};
 const base=(await gh('/git/ref/heads/main')).object.sha;
 const history=await gh('/commits?sha='+base+'&path=productos.js&per_page=30');
 const read=async sha=>{const c=await gh('/git/commits/'+sha);const t=await gh('/git/trees/'+c.tree.sha+'?recursive=1');if(t.truncated)fail(409,'Árbol demasiado grande.');const files=new Map(t.tree.filter(x=>x.type==='blob').map(x=>[x.path,x.sha]));const blob=await gh('/git/blobs/'+files.get('productos.js'));return {c,files,...parse(decode(blob.content))};};
 if(m.action==='list')return json({base,versions:history.map(x=>({sha:x.sha,date:x.commit.committer.date,message:x.commit.message.slice(0,300)}))});
 if(!['preview','restore'].includes(m.action)||!history.some(x=>x.sha===m.target))fail(400,'Versión no disponible.');
 if(m.base!==base)fail(409,'La rama cambió. Actualiza el historial.');
 const old=await read(base), target=await read(m.target);const high=Math.max(old.high,target.high);validRows(target.rows,high,old,true);
 const current=new Map(old.rows.map(p=>[p.id,p]));const previous=new Map(target.rows.map(p=>[p.id,p]));const clean=({disponible,...p})=>JSON.stringify(p);const summary={current:old.rows.length,target:target.rows.length,added:target.rows.filter(p=>!current.has(p.id)).length,removed:old.rows.filter(p=>!previous.has(p.id)).length,changed:target.rows.filter(p=>current.has(p.id)&&clean(p)!==clean(current.get(p.id))).length,high};
 if(m.action==='preview')return json({base,target:m.target,summary});
 if(!summary.added&&!summary.removed&&!summary.changed)fail(409,'La versión ya coincide con el catálogo actual.');
 const stock=await fetch(URL_SB+'/rest/v1/store_state?id=eq.metoo_baby&select=agotados_ids',{headers:{apikey:KEY,Authorization:auth}});if(!stock.ok)fail(502,'No se pudo leer inventario.');const ids=(await stock.json())[0]?.agotados_ids;if(!Array.isArray(ids))fail(502,'Inventario no disponible.');const exhausted=new Set(ids);
 const changes=[];for(const p of new Set(target.rows.flatMap(p=>variants(p.imagen)))){const sha=target.files.get(p);if(!sha){if(p.startsWith('img/')&&old.files.has(p))continue;fail(409,'Falta fotografía histórica: '+p);}if(old.files.get(p)!==sha)changes.push({path:p,mode:'100644',type:'blob',sha});}
 const output=target.rows.map(p=>({...p,disponible:!exhausted.has(p.id)}));const content=`const TIENDA_CONFIG = ${JSON.stringify(old.config,null,2)};\nconst MODELOS_AGOTADOS = ${JSON.stringify(ids)};\nconst METOO_LAST_ID = ${high};\nconst PRODUCTOS = ${JSON.stringify(output,null,2)};\n`;
 changes.push({path:'productos.js',mode:'100644',type:'blob',content});const tree=await gh('/git/trees','POST',{base_tree:old.c.tree.sha,tree:changes});const next=await gh('/git/commits','POST',{message:'Metoo: restaurar catálogo '+m.target+' desde administración [actor:'+(user.id==='0102ecae-fb7d-45f8-9d0d-0722c46999db'?'admin-1':'admin-2')+']',tree:tree.sha,parents:[base]});await gh('/git/refs/heads/main','PATCH',{sha:next.sha,force:false});return json({ok:true,commit:next.sha,summary});
 }catch(e){return json({error:e.status?e.message:'No se pudo completar la operación. Comprueba GitHub antes de reintentar.'},e.status||500);}}
