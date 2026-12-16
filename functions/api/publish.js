import {fail,json,boundedBody,methodNotAllowed,imageOK} from '../lib/security.js';
// Cloudflare Pages Function. No secret is sent to the browser.
const URL_SB='https://vyvchldlijadjivhfvft.supabase.co';
const KEY='sb_publishable_j_KJkzyw041wRUsTPvvf5w_CXjl7O5w';
const ADMINS=new Set(['0102ecae-fb7d-45f8-9d0d-0722c46999db','d870e14c-f552-4811-9130-b5e274fe4437']);
const MAX=20*1024*1024;
const MAX_STAGE_BODY=21*1024*1024, MAX_STAGE_FILES=15, MAX_PHOTOS=50, TTL=6*60*60*1000;
const baseOK=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
const shaOK=x=>typeof x==='string'&&/^[0-9a-f]{40}$/.test(x);
const newPathOK=p=>typeof p==='string'&&(/^(img)\/nuevos\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(p)||/^(img-webp|img-detail)\/nuevos\/[0-9a-f-]{36}\.(jpg|png|webp)\.webp$/.test(p));
const b64url=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function unb64url(s){if(typeof s!=='string'||!s||!/^[A-Za-z0-9_-]+$/.test(s))throw Error('Recibo inválido');return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));}
const receiptKey=env=>crypto.subtle.importKey('raw',new TextEncoder().encode('metoo-publish-staging-v1:'+env.GITHUB_TOKEN),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
async function signReceipt(env,payload){
 const bytes=new TextEncoder().encode(JSON.stringify(payload));
 const sig=await crypto.subtle.sign('HMAC',await receiptKey(env),bytes);
 return b64url(bytes)+'.'+b64url(new Uint8Array(sig));
}
async function readReceipt(env,token,uid,base){
 try{
  if(typeof token!=='string'||token.length>12000)throw Error();
  const parts=token.split('.');if(parts.length!==2)throw Error();
  const payload=unb64url(parts[0]),sig=unb64url(parts[1]);
  if(sig.length!==32||!await crypto.subtle.verify('HMAC',await receiptKey(env),sig,payload))throw Error();
  const x=JSON.parse(new TextDecoder().decode(payload));
  if(x.v!==1||x.uid!==uid||x.base!==base||!Number.isSafeInteger(x.exp)||x.exp<=Date.now()||!Array.isArray(x.files)||!x.files.length||x.files.length>MAX_STAGE_FILES)throw Error();
  for(const item of x.files)if(!Array.isArray(item)||item.length!==2||!newPathOK(item[0])||!shaOK(item[1]))throw Error();
  return x.files;
 }catch{fail(400,'Recibo de carga inválido o expirado. Reinicia la carga desde el borrador.');}
}
async function uploadBlob(gh,path,file){
 const bytes=new Uint8Array(await file.arrayBuffer());
 let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));
 const blob=await gh('/git/blobs','POST',{content:btoa(s),encoding:'base64'});
 if(!shaOK(blob.sha))fail(502,'GitHub no confirmó el archivo.');
 return [path,blob.sha];
}
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase();
const pathOK=p=>typeof p==='string'&&/^img\/[\p{L}\p{N} _./()-]+\.(jpg|jpeg|png|webp)$/iu.test(p)&&p.split('/').every(x=>x&&x!=='.'&&x!=='..');
const variants=p=>[p,p.replace(/^img\//,'img-webp/')+'.webp',p.replace(/^img\//,'img-detail/')+'.webp'];
async function digest(s){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');}
function decode(s){return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));}
function parse(s){const read=n=>{const m=s.match(new RegExp('(?:^|\\n)const '+n+'\\s*=\\s*([\\s\\S]*?);(?=\\s*(?:const |$))'));if(!m)throw Error('Formato de catálogo no reconocido');return JSON.parse(m[1]);};const rows=read('PRODUCTOS');return {rows,config:read('TIENDA_CONFIG'),high:/\bconst METOO_LAST_ID\s*=/.test(s)?read('METOO_LAST_ID'):Math.max(0,...rows.map(p=>p.id))};}
function validRows(rows,high,old){if(!Array.isArray(rows)||rows.length>9995||!Number.isInteger(high)||high<old.high||high>9995)fail(400,'IDs inválidos.');const ids=new Set(),codes=new Set(),oldIds=new Set(old.rows.map(p=>p.id));for(const p of rows){if(!p||Object.keys(p).some(k=>!['id','codigo','nombre','seccion','categoria','precio','imagen','descripcion','especificaciones','disponible'].includes(k))||!Number.isInteger(p.id)||p.id<1||p.id>high||ids.has(p.id)||(!oldIds.has(p.id)&&p.id<=old.high)||!['munecas','jugueteria'].includes(p.seccion)||!Number.isSafeInteger(p.precio)||p.precio<0||!pathOK(p.imagen))fail(400,'Producto inválido o ID reutilizado.');for(const k of ['codigo','nombre','categoria','descripcion','especificaciones'])if(typeof p[k]!=='string'||p[k].length>10000||(/[<>]/.test(p[k])))fail(400,'Texto inválido.');if(!p.codigo.trim()||!p.nombre.trim()||!p.categoria.trim()||norm(p.categoria)==='todos'||codes.has(norm(p.codigo)))fail(400,'Código duplicado o campo vacío.');ids.add(p.id);codes.add(norm(p.codigo));}}
export async function onRequest({request,env}){if(request.method!=='POST')return methodNotAllowed();try{
 if(new URL(request.url).origin!=='https://metoo-baby.pages.dev'||request.headers.get('Origin')!=='https://metoo-baby.pages.dev')fail(403,'Origen no autorizado.');
 const auth=request.headers.get('Authorization');if(!auth?.startsWith('Bearer ')||auth.length>8192)fail(401,'Inicia sesión.');
 const u=await fetch(URL_SB+'/auth/v1/user',{headers:{apikey:KEY,Authorization:auth}});if(!u.ok)fail(u.status>=500||u.status===429?502:401,u.status>=500||u.status===429?'Autenticación temporalmente no disponible.':'Sesión inválida.');const user=await u.json();if(!ADMINS.has(user.id))fail(403,'Sin permisos.');
 if(!env.GITHUB_TOKEN)fail(503,'Publicación no configurada.');
 const bounded=await boundedBody(request,MAX_STAGE_BODY,/^multipart\/form-data(?:;|$)/i);let form;try{form=await bounded.formData();}catch{fail(400,'Formulario inválido.');}
 if(form.getAll('manifest').length!==1)fail(400,'Manifiesto duplicado o ausente.');
 const raw=form.get('manifest');if(typeof raw!=='string'||new TextEncoder().encode(raw).byteLength>4*1024*1024)fail(400,'Manifiesto inválido.');
 let m;try{m=JSON.parse(raw);}catch{fail(400,'JSON inválido.');}
 if(!m||typeof m!=='object'||Array.isArray(m)||!baseOK(m.base))fail(400,'Manifiesto inválido.');
 const action=m.action===undefined?'legacy':m.action;
 if(!['legacy','stage','finalize'].includes(action))fail(400,'Operación no admitida.');
 if(action!=='stage'&&!Array.isArray(m.rows))fail(400,'Manifiesto inválido.');
 // Pace sequential writes to reduce GitHub secondary rate-limit pressure, including across batches.
 const gh=async(path,method='GET',body)=>{if(action!=='legacy'&&method!=='GET')await new Promise(resolve=>setTimeout(resolve,1100));const r=await fetch('https://api.github.com/repos/LordOopss/Metoo'+path,{method,headers:{Authorization:'Bearer '+env.GITHUB_TOKEN,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'Metoo-Publisher','Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});if(!r.ok){
 const operation=method+' '+path.split('?')[0].replace(/\/[0-9a-f]{40}(?=\/|$)/gi,'/:sha');
 const clean=value=>String(value??'').split(env.GITHUB_TOKEN).join('[REDACTADO]').replace(/(?:github_pat_|gh[pousr]_)[A-Za-z0-9_]+/g,'[REDACTADO]').replace(/[\x00-\x1f\x7f]/g,' ').slice(0,350);
 let message='Sin mensaje JSON';try{const detail=await r.json();if(typeof detail.message==='string')message=clean(detail.message);}catch{}
 const fields=[operation,'HTTP '+r.status,message];
 for(const h of ['x-github-request-id','x-accepted-github-permissions','x-ratelimit-remaining','x-ratelimit-reset','retry-after']){const v=r.headers.get(h);if(v)fields.push(h+': '+clean(v));}
 fail(r.status===409||r.status===422?409:502,'GitHub: '+fields.join(' | '));
 }return r.json();};
 const ref=await gh('/git/ref/heads/main'),base=ref.object.sha,commit=await gh('/git/commits/'+base),tree=await gh('/git/trees/'+commit.tree.sha+'?recursive=1');if(tree.truncated)fail(409,'Árbol demasiado grande; publicación manual necesaria.');const existing=new Map(tree.tree.filter(x=>x.type==='blob').map(x=>[x.path,x.sha]));
 const oldBlob=await gh('/git/blobs/'+existing.get('productos.js'));const old=parse(decode(oldBlob.content));
 const original=JSON.stringify([old.rows.map(({disponible,...p})=>p),old.high]);
 const currentHash=await digest(original);
 // A staged blob is not attached to any tree or main until finalization.
 if(action==='stage'){
  if(m.base!==currentHash)fail(409,'El catálogo cambió. Exporta tu borrador y recarga antes de reintentar.');
  const seen=new Set(),files=[];let payloadBytes=0;
  for(const [k,v] of form){
   if(k==='manifest')continue;
   if(!k.startsWith('file:')||typeof v==='string')fail(400,'Archivo inválido.');
   const path=k.slice(5);
   if(!newPathOK(path)||existing.has(path)||seen.has(path)||v.size<1||v.size>MAX)fail(400,'Ruta, tamaño o archivo no permitido.');
   seen.add(path);files.push([path,v]);payloadBytes+=v.size;
  }
  if(!files.length||files.length>MAX_STAGE_FILES||payloadBytes>MAX)fail(413,'Lote demasiado grande; divide las fotografías.');
  // Validate all before sending any bytes to GitHub.
  for(const [path,v] of files)if(!imageOK(path,new Uint8Array(await v.arrayBuffer())))fail(400,'Formato de imagen inválido: '+path);
  const uploaded=[];for(const [path,v] of files)uploaded.push(await uploadBlob(gh,path,v));
  const expires=Date.now()+TTL;
  const receipt=await signReceipt(env,{v:1,uid:user.id,base:m.base,exp:expires,files:uploaded});
  return json({ok:true,receipt,expires,files:uploaded.length});
 }
 validRows(m.rows,m.high,old);
 const intended=JSON.stringify([m.rows.map(({disponible,...p})=>p),m.high]);
 // A response may be lost after the atomic update. Retrying exactly the same
 // catalog is safe: confirm the already-applied version instead of committing again.
 if(original===intended){
  if(action==='finalize'){
   for(const p of m.rows)if(!variants(p.imagen).slice(1).every(x=>existing.has(x)))fail(409,'Faltan variantes en el catálogo actual.');
   return json({ok:true,commit:base,products:old.rows.length,alreadyPublished:true});
  }
  fail(409,'No hay cambios de catálogo para publicar.');
 }
 if(m.base!==currentHash)fail(409,'El catálogo cambió. Exporta tu borrador y recarga antes de reintentar.');
 const permitted=new Set(m.rows.flatMap(p=>variants(p.imagen))),needed=new Set(m.rows.flatMap(p=>variants(p.imagen).slice(1)));
 const seen=new Set(),uploads=[],staged=[];
 if(action==='finalize'){
  if(!Array.isArray(m.receipts)||m.receipts.length>MAX_PHOTOS*3||new Set(m.receipts).size!==m.receipts.length)fail(400,'Recibos inválidos.');
  if([...form.keys()].some(k=>k!=='manifest'))fail(400,'La confirmación no admite archivos.');
  for(const receipt of m.receipts){
   const batch=await readReceipt(env,receipt,user.id,m.base);
   for(const [path,sha] of batch){
    if(!permitted.has(path)||existing.has(path)||seen.has(path))fail(400,'Recibo no corresponde a este catálogo.');
    seen.add(path);staged.push([path,sha]);
   }
  }
  if(staged.length>MAX_PHOTOS*3)fail(413,'Máximo 50 fotografías nuevas por publicación.');
  const oldImages=new Set(old.rows.map(p=>p.imagen));
  const originals=new Set(m.rows.map(p=>p.imagen).filter(p=>!existing.has(p)&&!oldImages.has(p)));
  if(originals.size>MAX_PHOTOS)fail(413,'Máximo 50 fotografías nuevas por publicación.');
 }else{
  let bytes=new TextEncoder().encode(raw).byteLength;
  for(const [k,v] of form){
   if(k==='manifest')continue;
   if(!k.startsWith('file:')||typeof v==='string')fail(400,'Archivo inválido.');
   const p=k.slice(5);
   if(!permitted.has(p)||!newPathOK(p)||existing.has(p)||seen.has(p)||v.size>MAX)fail(400,'Ruta no autorizada o archivo existente.');
   seen.add(p);uploads.push([p,v]);bytes+=v.size;
  }
  if(uploads.length>30||bytes>MAX)fail(413,'Máximo 10 fotografías nuevas por publicación antigua.');
  for(const [p,v] of uploads)if(!imageOK(p,new Uint8Array(await v.arrayBuffer())))fail(400,'Formato de imagen inválido.');
 }
 for(const p of needed)if(!existing.has(p)&&!seen.has(p))fail(400,'Falta imagen optimizada: '+p);
 for(const p of m.rows.map(x=>x.imagen))if(!old.rows.some(x=>x.imagen===p)&&!existing.has(p)&&(!seen.has(p)||!variants(p).every(x=>seen.has(x))))fail(400,'Falta fotografía original o variantes.');
 const stock=await fetch(URL_SB+'/rest/v1/store_state?id=eq.metoo_baby&select=agotados_ids',{headers:{apikey:KEY,Authorization:auth}});if(!stock.ok)fail(502,'No se pudo leer inventario.');const ids=(await stock.json())[0]?.agotados_ids;if(!Array.isArray(ids))fail(502,'Inventario no disponible.');const exhausted=new Set(ids);const output=m.rows.map(p=>({...p,disponible:!exhausted.has(p.id)}));const content=`const TIENDA_CONFIG = ${JSON.stringify(old.config,null,2)};\nconst MODELOS_AGOTADOS = ${JSON.stringify(ids)};\nconst METOO_LAST_ID = ${m.high};\nconst PRODUCTOS = ${JSON.stringify(output,null,2)};\n`;
 const changes=[{path:'productos.js',mode:'100644',type:'blob',content}];
 for(const [p,sha] of staged)changes.push({path:p,mode:'100644',type:'blob',sha});
 for(const [p,v] of uploads){const [,sha]=await uploadBlob(gh,p,v);changes.push({path:p,mode:'100644',type:'blob',sha});}
 const nextTree=await gh('/git/trees','POST',{base_tree:commit.tree.sha,tree:changes});const next=await gh('/git/commits','POST',{message:'Metoo: publicar catálogo desde administración [actor:'+ (user.id==='0102ecae-fb7d-45f8-9d0d-0722c46999db'?'admin-1':'admin-2') +']',tree:nextTree.sha,parents:[base]});await gh('/git/refs/heads/main','PATCH',{sha:next.sha,force:false});return json({ok:true,commit:next.sha,products:output.length});
 }catch(e){return json({error:e.status?e.message:'No se pudo completar la publicación. Comprueba GitHub antes de reintentar.'},e.status||500);}}
