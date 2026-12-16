// Publicación por lotes. Cada ruta conserva su archivo original y sus 2 variantes.
const MetooBatchPublisher=(()=>{
  const MIB=1024*1024, MAX_PHOTOS=50, MAX_FILES=15, SOFT_BYTES=6*MIB, MAX_FILE=20*MIB;
  function createBatches(entries){
    if(!Array.isArray(entries)||entries.length>MAX_PHOTOS*3)throw Error('Máximo 50 fotografías nuevas por publicación.');
    const batches=[],seen=new Set();let group=[],bytes=0;
    for(const entry of entries){
      const [path,blob]=entry;
      if(typeof path!=='string'||seen.has(path)||!blob||!Number.isSafeInteger(blob.size)||blob.size<1||blob.size>MAX_FILE)throw Error('Fotografía inválida o de más de 20 MiB.');
      seen.add(path);
      if(group.length&&(group.length>=MAX_FILES||bytes+blob.size>SOFT_BYTES)){batches.push(group);group=[];bytes=0;}
      group.push(entry);bytes+=blob.size;
      if(bytes>=SOFT_BYTES){batches.push(group);group=[];bytes=0;}
    }
    if(group.length)batches.push(group);
    return batches;
  }
  function pendingPhotos(rows,photos){return [...new Set(rows.map(p=>p.imagen))].filter(p=>photos.has(p)).length;}
  function entriesFor(rows,photos){
    const paths=[...new Set(rows.map(p=>p.imagen))].filter(p=>photos.has(p));
    if(paths.length>MAX_PHOTOS)throw Error('Hay más de 50 fotografías nuevas en este borrador. Exporta ZIP o divide los cambios.');
    return paths.flatMap(path=>{const photo=photos.get(path);return [[path,photo.original],[path.replace(/^img\//,'img-webp/')+'.webp',photo.thumb.blob],[path.replace(/^img\//,'img-detail/')+'.webp',photo.detail.blob]];});
  }
  async function run({manifest,entries,cache,post,progress,now=Date.now}){
    const batches=createBatches(entries);
    // Cache lives only in the current, unchanged authenticated draft.
    if(cache.receipts.length>batches.length)throw Error('El plan de publicación cambió.');
    if(!cache.finalAttempted&&cache.receipts.some(r=>r.expires<=now()+30000))cache.receipts=[];
    for(let i=cache.receipts.length;i<batches.length;i++){
      progress('Cargando lote '+(i+1)+' de '+batches.length+' · '+cache.receipts.reduce((n,r)=>n+r.files,0)+'/'+entries.length+' archivos preparados. No cierres esta página.');
      const form=new FormData();form.append('manifest',JSON.stringify({action:'stage',base:manifest.base}));
      for(const [path,blob] of batches[i])form.append('file:'+path,blob);
      const result=await post(form);
      if(typeof result.receipt!=='string'||!result.receipt||!Number.isSafeInteger(result.expires)||result.expires<=now()||result.files!==batches[i].length)throw Error('No se confirmó el lote. Puedes reintentar.');
      cache.receipts.push({receipt:result.receipt,expires:result.expires,files:result.files});
    }
    progress('Todos los archivos preparados. Confirmando un único commit del catálogo en GitHub…');
    const form=new FormData();form.append('manifest',JSON.stringify({...manifest,action:'finalize',receipts:cache.receipts.map(x=>x.receipt)}));
    cache.finalAttempted=true;
    try{return await post(form);}catch(e){if(e.status===400&&/recibo/i.test(e.message)){cache.receipts=[];cache.finalAttempted=false;}throw e;}
  }
  return {MAX_PHOTOS,createBatches,pendingPhotos,entriesFor,run};
})();
// Borrador independiente: no modifica PRODUCTOS ni el inventario remoto.
document.addEventListener('DOMContentLoaded', () => {
  const allowed = ['d870e14c-f552-4811-9130-b5e274fe4437','0102ecae-fb7d-45f8-9d0d-0722c46999db'];
  const $ = id => document.getElementById(id);
  let rows = null, retired = [], high = 0, editing = null, dirty = false, owner = null;
  let photos=new Map(), pending=null, generation=0, busy=false, urls=[];
  const dialog = document.createElement('dialog');
  dialog.style.cssText = 'width:min(94vw,850px);max-height:90vh;overflow:auto;padding:20px;border-radius:20px;background:white;color:#333;';
  dialog.innerHTML = `<h2 class="font-bold text-xl">Gestor de productos · borrador</h2>
  <p class="text-sm">Publica desde este panel o exporta un respaldo ZIP. El inventario se gestiona aparte.</p>
  <div class="flex flex-wrap gap-2 my-3"><button id="crudNew" type="button">+ Nuevo producto</button><button id="crudImport" type="button">Importar productos</button><button id="crudBulk" type="button">Categorías y precios</button><button id="crudPublish" type="button">Publicar catálogo</button><button id="crudExport" type="button">Exportar catálogo ZIP</button><button id="crudReset" type="button">Descartar borrador</button><button id="crudClose" type="button">Volver al inventario</button></div>
  <section id="crudBulkPanel" hidden style="border:1px solid #ddd;padding:12px;border-radius:10px;margin:12px 0"></section><p id="crudStatus" role="status" class="text-sm my-2"></p>
  <form id="crudForm" hidden><h3 id="crudTitle" class="font-bold"></h3>
  <div id="crudFields"></div><button type="submit">Guardar en borrador</button> <button id="crudCancel" type="button">Cancelar edición</button></form>
  <label for="crudSearch">Buscar productos</label><input id="crudSearch" type="search" placeholder="Nombre, código, categoría o ID" />
  <div id="crudList"></div><button id="crudMore" type="button">Ver más</button><h3 class="font-bold mt-4">Archivados en este borrador</h3><div id="crudRetired"></div>`;
  const style = document.createElement('style'); style.textContent = `dialog::backdrop{background:#0008} #crudForm label{display:block;margin-top:8px} #crudForm input,#crudForm select,#crudForm textarea,#crudSearch{display:block;width:100%;border:1px solid #bbb;border-radius:8px;padding:8px;margin:4px 0 8px} #crudForm[hidden]{display:none} dialog button{border:1px solid #e4a0ad;border-radius:8px;padding:7px 10px;margin:3px;color:#9d174d} dialog button:focus-visible{outline:2px solid #9d174d} #crudForm{border:1px solid #ddd;padding:12px;border-radius:10px;margin:12px 0} .crud-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;border-bottom:1px solid #eee;padding:8px 0} .crud-row span{flex:1;min-width:150px;overflow-wrap:anywhere}`; document.head.append(style); document.body.append(dialog);
  const fields = [['codigo','Código'],['nombre','Nombre'],['seccion','Sección'],['categoria','Categoría'],['precio','Precio COP (0 = consultar)'],['imagen','Ruta de imagen original (img/...)'],['descripcion','Descripción'],['especificaciones','Especificaciones']];
  for (const [key,label] of fields) { const l=document.createElement('label'); l.textContent=label; l.htmlFor='crud_'+key; const el=document.createElement(key==='seccion'?'select': ['descripcion','especificaciones'].includes(key)?'textarea':'input'); el.id='crud_'+key; if(key==='seccion') for(const [v,t] of [['munecas','Muñecas'],['jugueteria','Juguetería']]) {const o=document.createElement('option');o.value=v;o.textContent=t;el.append(o);} if(key==='precio'){el.type='number';el.min='0';el.step='1';} el.required=!['descripcion','especificaciones'].includes(key); $('crudFields').append(l,el); }
  const imageField=$('crud_imagen'); imageField.readOnly=true; imageField.required=false;
  const picker=document.createElement('input');picker.type='file';picker.accept='image/jpeg,image/png,image/webp';picker.id='crudPhoto';
  const photoLabel=document.createElement('label');photoLabel.htmlFor=picker.id;photoLabel.textContent='Seleccionar fotografía (JPG, PNG o WebP)';
  const preview=document.createElement('div');preview.setAttribute('role','status');imageField.after(photoLabel,picker,preview);
  // AI is optional, visible only when creating a new product. Existing CRUD remains usable.
  const aiPanel=document.createElement('section');
  aiPanel.id='crudAi';aiPanel.hidden=true;
  aiPanel.style.cssText='border:1px solid #e4a0ad;border-radius:12px;padding:12px;margin:12px 0;background:#fff7f9;overflow-wrap:anywhere';
  aiPanel.innerHTML=`<h3 class="font-bold">Metoo AI 1.2 · Asistente visual</h3>
  <p class="text-sm">Selecciona la foto y pulsa Analizar. Solo se envía a Cloudflare una copia reducida de la foto. No se publica nada automáticamente.</p>
  <button id="aiAnalyze" type="button" disabled>✦ Analizar fotografía</button>
  <button id="aiCode" type="button">Sugerir código</button>
  <p id="aiStatus" role="status" aria-live="polite" class="text-sm"></p>
  <div id="aiReview" hidden>
    <p class="font-bold">Propuesta para revisar</p><div id="aiPreview"></div>
    <label for="aiCategory">Confirma la categoría (especialmente medidas, material y funciones)</label>
    <select id="aiCategory"></select>
    <label for="aiFamily">Serie del código</label><select id="aiFamily"><option value="toy">Juguetería (JUG-)</option><option value="reborn">Reborn (001...)</option><option value="interactive">Interactiva (REF-)</option></select>
    <label><input type="checkbox" id="aiConfirm" style="display:inline;width:auto"> Revisé la foto y los datos sugeridos. Quitaré lo que no pueda verificar.</label>
    <button id="aiApply" type="button" disabled>Usar sugerencias</button>
    <button id="aiDiscard" type="button">Descartar sugerencias</button>
  </div>
  <details id="aiSetup" hidden><summary>Activación inicial (Juanma)</summary>
    <p>Solo una vez: lee las condiciones del modelo en <a href="https://developers.cloudflare.com/workers-ai/models/llama-3.2-11b-vision-instruct/" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">la documentación oficial</a>.</p>
    <button id="aiAgree" type="button">Aceptar condiciones del modelo</button>
  </details>
  <p class="text-sm">El precio lo defines tú (0 = consultar). Si la IA no funciona, llena los campos como siempre.</p>`;
  // Place above the fields so the mobile owner sees the assistant immediately.
  $('crudFields').before(aiPanel);
  // Keep the photo picker immediately before the assistant, with the same original controls.
  const imageLabel=imageField.previousElementSibling;
  aiPanel.before(imageLabel,imageField,photoLabel,picker,preview);
  const catsList=document.createElement('datalist');catsList.id='crudCategoryList';$('crud_categoria').setAttribute('list',catsList.id);$('crudFields').append(catsList);
  const duplicateStatus=document.createElement('p');duplicateStatus.id='crudDuplicateStatus';duplicateStatus.setAttribute('role','status');duplicateStatus.style.cssText='color:#9a3412;font-size:13px;white-space:pre-line;overflow-wrap:anywhere';$('crudFields').after(duplicateStatus);
  let aiSuggestion=null,aiTask=null;
  const aiStatus=t=>{$('aiStatus').textContent=t;};
  const aiOwner=allowed[1];
  const activeNew=()=>!!rows&&editing===null&&!$('crudForm').hidden&&dialog.open;
  function refreshAi(){aiPanel.hidden=editing!==null;$('aiAnalyze').disabled=!pending||busy||!!aiTask;$('aiSetup').hidden=owner!==aiOwner;$('aiAgree').disabled=!!aiTask;$('aiApply').disabled=!aiSuggestion||!$('aiConfirm').checked||!!aiTask;}
  function clearSuggestion(){aiSuggestion=null;$('aiReview').hidden=true;$('aiConfirm').checked=false;$('aiPreview').replaceChildren();refreshAi();}
  function resetAi(){if(aiTask){aiTask.abort();aiTask=null;}clearSuggestion();aiStatus('');duplicateStatus.textContent='';}
  function updateCategories(){catsList.replaceChildren();for(const c of MetooAI.categories(rows||[]).filter(c=>c.seccion===$('crud_seccion').value)){const o=document.createElement('option');o.value=c.categoria;catsList.append(o);}}
  function values(){return Object.fromEntries(fields.map(([k])=>[k,$('crud_'+k).value.trim()]));}
  function warnDuplicates(v){const all=(rows||[]).concat(retired);const hits=MetooAI.duplicates(v,all,editing,pending?.original?.name||'');if(pending?.fingerprint)for(const p of all){if(p.id===editing||photos.get(p.imagen)?.fingerprint!==pending.fingerprint)continue;const found=hits.find(h=>h.product.id===p.id);if(found)found.reasons.push('misma foto del borrador');else hits.unshift({product:p,reasons:['misma foto del borrador']});}hits.splice(8);duplicateStatus.textContent=hits.length?'Posibles duplicados (revisa antes de guardar):\n'+hits.map(h=>h.product.codigo+' · '+h.product.nombre+' ('+h.reasons.join(', ')+')').join('\n'):'';return hits;}
  function familyFor(section,category){return section==='jugueteria'?'toy':/interactiv/i.test(category)?'interactive':'reborn';}
  function suggestCode(family){const code=MetooAI.nextCode(rows.concat(retired),high,family);$('crud_codigo').value=code;if(family!=='toy'&&!$('crud_nombre').value.trim())$('crud_nombre').value=MetooAI.dollName(code,family);return code;}
  $('crud_seccion').addEventListener('change',updateCategories);
  $('aiCode').onclick=()=>{if(!activeNew())return;try{if($('crud_codigo').value.trim()&&!confirm('¿Reemplazar el código escrito?'))return;suggestCode(familyFor($('crud_seccion').value,$('crud_categoria').value));warnDuplicates(values());aiStatus('Código sugerido. Revisa la serie y los campos antes de guardar.');}catch(e){aiStatus(e.message);}};
  function showSuggestion(s){
    s=MetooAI.refineSuggestion(s,rows);aiSuggestion=s;$('aiPreview').replaceChildren();
    for(const [label,value] of [['Nombre',s.nombre],['Sección',s.seccion==='munecas'?'Muñecas':s.seccion==='jugueteria'?'Juguetería':'Sin determinar'],['Categoría sugerida',s.categoria||'Confirma manualmente'],['Descripción',s.descripcion||'Sin rasgos verificables; completa manualmente'],['Especificaciones',s.especificaciones||'Sin verificar']]){
      const line=document.createElement('p');line.textContent=label+': '+value;$('aiPreview').append(line);
    }
    const source=document.createElement('p');source.textContent='Categoría: '+s.categorySource;$('aiPreview').append(source);
    if(s.related?.length){const list=document.createElement('p');list.textContent='Referencias del catálogo (no necesariamente duplicados): '+s.related.map(p=>p.codigo+' · '+p.nombre).join(' | ');$('aiPreview').append(list);}
    const packaging=document.createElement('p');packaging.textContent='Texto detectado en el empaque (solo referencia; comprueba que sea legible): '+(s.empaque?.length?s.empaque.join(' · '):'No se leyó texto con claridad');$('aiPreview').append(packaging);
    const sel=$('aiCategory');sel.replaceChildren();const empty=document.createElement('option');empty.value='';empty.textContent='Selecciona una categoría existente o déjala para completar manualmente';sel.append(empty);
    for(const c of MetooAI.categories(rows)){const o=document.createElement('option');o.value=JSON.stringify(c);o.textContent=(c.seccion==='munecas'?'Muñecas · ':'Juguetería · ')+c.categoria;sel.append(o);}
    if(s.categoria&&s.seccion)sel.value=JSON.stringify({seccion:s.seccion,categoria:s.categoria});
    $('aiFamily').value=familyFor(s.seccion||$('crud_seccion').value,s.categoria);$('aiReview').hidden=false;$('aiConfirm').checked=false;refreshAi();
    warnDuplicates({...values(),nombre:s.nombre,seccion:s.seccion||$('crud_seccion').value});
  }
  $('aiCategory').onchange=()=>{if($('aiCategory').value){const c=JSON.parse($('aiCategory').value);$('aiFamily').value=familyFor(c.seccion,c.categoria);}};
  $('aiConfirm').onchange=refreshAi;
  $('aiDiscard').onclick=()=>{clearSuggestion();duplicateStatus.textContent='';aiStatus('Sugerencias descartadas. Puedes completar los campos manualmente.');};
  $('aiApply').onclick=()=>{
    if(!activeNew()||!aiSuggestion||!$('aiConfirm').checked)return;
    const s=aiSuggestion,category=$('aiCategory').value?JSON.parse($('aiCategory').value):null,section=category?.seccion||s.seccion||$('crud_seccion').value;
    const family=$('aiFamily').value;
    if((section==='jugueteria')!==(family==='toy')){aiStatus('La serie debe corresponder a la sección seleccionada.');return;}
    const current=values();
    if(['nombre','descripcion','especificaciones','categoria'].some(k=>current[k])&&!confirm('¿Usar la propuesta? Se reemplazan los datos sugeridos que no estén vacíos. El precio y la foto no cambian.'))return;
    try{
      const code=current.codigo||MetooAI.nextCode(rows.concat(retired),high,family);
      const expected=family==='toy'?/^JUG-\d+$/i:family==='interactive'?/^REF-\d+$/i:/^\d+$/;
      if(!expected.test(code)){aiStatus('El código escrito no corresponde a la serie. Corrígelo o bórralo y vuelve a aplicar.');return;}
      $('crud_codigo').value=code;$('crud_seccion').value=section;
      $('crud_categoria').value=category?.categoria||(current.seccion===section?current.categoria:'');
      $('crud_nombre').value=family==='toy'?s.nombre:MetooAI.dollName(code,family);
      $('crud_descripcion').value=s.descripcion||(current.seccion===section?current.descripcion:'');$('crud_especificaciones').value=s.especificaciones||(current.seccion===section?current.especificaciones:'');
      updateCategories();clearSuggestion();warnDuplicates(values());
      aiStatus('Datos rellenados. Confirma categoría, características y precio antes de guardar en borrador.');
    }catch(e){aiStatus(e.message);}
  };
  async function callAi(action){
    if(!activeNew()||aiTask||(action==='analyze'&&(!pending||busy)))return;
    const controller=new AbortController(),photo=pending,uid=owner,gen=generation;
    aiTask=controller;clearSuggestion();aiStatus(action==='agree'?'Activando modelo…':'Analizando fotografía…');refreshAi();
    const timeout=setTimeout(()=>controller.abort(),45000);
    const same=()=>aiTask===controller&&generation===gen&&owner===uid&&activeNew();
    try{
      const {data,error}=await supabaseClient.auth.getSession();if(error||!data.session||data.session.user.id!==uid)throw Error('Inicia sesión nuevamente.');
      const payload=action==='agree'?{action,confirm:true}:{action,categories:MetooAI.categories(rows),image:await MetooAI.jpeg(photo.detail.blob)};
      if(!same())return;
      const r=await fetch('/api/ai',{method:'POST',headers:{Authorization:'Bearer '+data.session.access_token,'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal});
      let result;try{result=await r.json();}catch{throw Error('La función de IA no está disponible.');}
      if(!same())return;if(!r.ok||!result.ok)throw Error(result.error||'IA no disponible.');
      if(action==='analyze'){showSuggestion(result.suggestion);aiStatus('Propuesta generada. Revisa y confirma los datos y las referencias. Intentos restantes hoy: '+result.remaining+'.');}
      else aiStatus('Activación solicitada correctamente. Ya puedes probar una fotografía.');
    }catch(e){if(same())aiStatus((e.name==='AbortError'?'Tiempo de espera agotado.':e.message)+' Puedes continuar manualmente.');}
    finally{clearTimeout(timeout);if(aiTask===controller){aiTask=null;refreshAi();}}
  }
  $('aiAnalyze').onclick=()=>callAi('analyze');
  $('aiAgree').onclick=()=>{if(owner===aiOwner&&confirm('¿Has leído y aceptas la licencia y política de uso de Meta enlazadas arriba? Esta acción activa el modelo para tu cuenta de Cloudflare.'))callAi('agree');};
  function clearPhoto(){generation++;pending=null;busy=false;picker.value='';for(const u of urls)URL.revokeObjectURL(u);urls=[];preview.replaceChildren();resetAi();}
  function showPhoto(photo){for(const u of urls)URL.revokeObjectURL(u);urls=[];preview.replaceChildren();for(const [label,item] of [['Catálogo',photo.thumb],['Detalle',photo.detail]]){const box=document.createElement('div'),img=document.createElement('img');const u=URL.createObjectURL(item.blob);urls.push(u);img.src=u;img.alt=label;img.style.cssText='max-width:160px;max-height:160px;object-fit:contain';box.textContent=`${label}: ${item.width} × ${item.height} px · ${Math.round(item.blob.size/1024)} KiB`;box.append(img);preview.append(box);}}
  picker.onchange=async()=>{const file=picker.files[0];if(!file)return;resetAi();pending=null;imageField.value=editing===null?'':(rows?.find(p=>p.id===editing)?.imagen||'');const token=++generation;busy=true;refreshAi();preview.textContent='Procesando fotografía…';try{const photo=await MetooPhotos.process(file);try{photo.fingerprint=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await photo.thumb.blob.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');}catch{}if(token!==generation)return;pending=photo;imageField.value=photo.path;showPhoto(photo);}catch(e){if(token===generation){preview.textContent=e.message;picker.value='';}}finally{if(token===generation){busy=false;refreshAi();}}};
  const msg=t=>{$('crudStatus').textContent=t;};
  async function authorized(){ if(!supabaseClient)return null; const {data,error}=await supabaseClient.auth.getUser(); return !error && allowed.includes(data?.user?.id)?data.user.id:null; }
  function init(){publishCache=null;undo=null;invalidateBulk();bulk.hidden=true;clearPhoto();photos.clear();rows=JSON.parse(JSON.stringify(PRODUCTOS));retired=[];high=Math.max(typeof METOO_LAST_ID==='number'?METOO_LAST_ID:0,...rows.map(p=>p.id),0);dirty=false;editing=null;$('crudForm').hidden=true;}
  const bulk=$('crudBulkPanel');
  bulk.innerHTML=`<h3 class="font-bold">Categorías y precios masivos</h3>
  <p>Solo productos activos del borrador. Las referencias archivadas no cambian.</p>
  <label>Sección <select id="bulkSection"><option value="munecas">Muñecas</option><option value="jugueteria">Juguetería</option></select></label>
  <label>Categoría <select id="bulkCategory"></select></label>
  <label>Operación <select id="bulkOperation"><option value="rename">Renombrar / fusionar categoría</option><option value="percent">Variación porcentual</option><option value="fixed">Variación fija COP</option><option value="set">Establecer precio COP</option></select></label>
  <label id="bulkValueLabel" for="bulkValue">Nuevo nombre</label><input id="bulkValue" type="text" maxlength="120">
  <label><input id="bulkZero" type="checkbox"> Incluir productos con precio a consultar (0)</label>
  <div><button id="bulkPreview" type="button">Vista previa</button><button id="bulkApply" type="button" disabled>Aplicar cambios</button><button id="bulkUndo" type="button" disabled>Deshacer último lote</button></div>
  <p id="bulkStatus" role="status"></p><div id="bulkResults" style="max-height:240px;overflow:auto"></div>`;
  const bulkStyle=document.createElement('style');bulkStyle.textContent='#crudBulkPanel label{display:block;margin:8px 0} #crudBulkPanel select,#bulkValue{display:block;width:100%;border:1px solid #bbb;border-radius:8px;padding:8px} #crudBulkPanel button:disabled{opacity:.45;cursor:not-allowed}';document.head.append(bulkStyle);
  let plan=null, undo=null;
  function invalidateBulk(){plan=null;$('bulkApply').disabled=true;$('bulkResults').replaceChildren();$('bulkStatus').textContent='';}
  function refreshBulk(){const sel=$('bulkCategory'),old=sel.value;sel.replaceChildren();const cats=[...new Set((rows||[]).filter(p=>p.seccion===$('bulkSection').value).map(p=>p.categoria))].sort((a,b)=>a.localeCompare(b,'es'));for(const c of cats){const o=document.createElement('option');o.value=c;o.textContent=c;sel.append(o);}if(cats.includes(old))sel.value=old;invalidateBulk();$('bulkUndo').disabled=!undo;}
  function configureBulk(){const rename=$('bulkOperation').value==='rename';$('bulkValueLabel').textContent=rename?'Nuevo nombre de categoría':'Valor (negativo para reducir)';$('bulkValue').value='';$('bulkZero').disabled=rename;invalidateBulk();}
  $('crudBulk').onclick=()=>{if(!$('crudForm').hidden){msg('Guarda o cancela la edición primero.');return;}bulk.hidden=!bulk.hidden;if(!bulk.hidden){refreshBulk();configureBulk();}};
  $('bulkSection').onchange=refreshBulk;$('bulkCategory').onchange=invalidateBulk;$('bulkOperation').onchange=configureBulk;$('bulkValue').oninput=invalidateBulk;$('bulkZero').onchange=invalidateBulk;
  $('bulkPreview').onclick=()=>{invalidateBulk();try{const op=$('bulkOperation').value, raw=$('bulkValue').value.trim(), section=$('bulkSection').value, cat=$('bulkCategory').value;if(!cat||!raw)throw Error('Selecciona categoría y valor.');const rename=op==='rename';let target=raw;if(rename){if(normalizeText(raw)==='todos'||raw.length>120)throw Error('Nombre de categoría inválido.');const existing=rows.find(p=>p.seccion===section&&normalizeText(p.categoria)===normalizeText(raw)&&p.categoria!==cat);if(existing)target=existing.categoria;}else if(!/^[+-]?\d+(\.\d{1,2})?$/.test(raw)||!Number.isFinite(Number(raw))||(op!=='percent'&&!Number.isSafeInteger(Number(raw))))throw Error('Introduce un número válido; usa punto decimal para porcentajes.');const changes=[];for(const p of rows.filter(p=>p.seccion===section&&p.categoria===cat)){if(!rename&&p.precio===0&&!$('bulkZero').checked)continue;const key=rename?'categoria':'precio';const n=Number(raw);const next=rename?target:op==='percent'?Math.round(p.precio*(1+n/100)):op==='fixed'?p.precio+n:n;if(!rename&&(!Number.isSafeInteger(next)||next<0))throw Error('El lote produciría precios negativos o fuera de rango. No se aplicó nada.');if(next!==p[key])changes.push({id:p.id,key,old:p[key],next});}if(!changes.length)throw Error('No hay cambios aplicables.');plan=changes;for(const c of changes.slice(0,30)){const line=document.createElement('div');line.textContent=`#${c.id}: ${c.key==='precio'?formatCOP(c.old):c.old} → ${c.key==='precio'?formatCOP(c.next):c.next}`;$('bulkResults').append(line);}$('bulkStatus').textContent=`${changes.length} productos cambiarán. Vista de hasta 30 referencias.`;$('bulkApply').disabled=false;}catch(e){$('bulkStatus').textContent=e.message;}};
  $('bulkApply').onclick=()=>{if(!plan||!$('crudForm').hidden)return;if(!plan.every(c=>rows.some(p=>p.id===c.id&&p[c.key]===c.old))){invalidateBulk();return;}if(!confirm(`¿Aplicar cambios a ${plan.length} productos?`))return;const changes=plan;for(const c of changes)rows.find(p=>p.id===c.id)[c.key]=c.next;undo=changes;dirty=true;render();$('bulkStatus').textContent=`Lote aplicado: ${changes.length} productos.`;};
  $('bulkUndo').onclick=()=>{if(!undo||!$('crudForm').hidden)return;if(!undo.every(c=>rows.some(p=>p.id===c.id&&p[c.key]===c.next))){$('bulkStatus').textContent='No se puede deshacer: hay cambios posteriores en las referencias.';return;}if(!confirm('¿Deshacer el último lote?'))return;for(const c of undo)rows.find(p=>p.id===c.id)[c.key]=c.old;undo=null;dirty=true;render();$('bulkStatus').textContent='Último lote deshecho.';};
  const imp=document.createElement('dialog');imp.style.cssText='width:min(92vw,760px);max-height:85vh;overflow:auto;padding:20px;border-radius:16px;background:white;color:#333';imp.innerHTML=`<h2>Importación masiva</h2><p>Hasta 50 productos nuevos. CSV UTF-8; precio entero sin separadores. Imagen: nombre exacto del archivo o vacío para buscar por código.</p><button id="impTemplate">Descargar plantilla CSV</button><p><label>Archivo CSV <input id="impCsv" type="file" accept=".csv,text/csv"></label></p><p><label>Fotografías <input id="impFiles" type="file" multiple accept="image/jpeg,image/png,image/webp"></label></p><button id="impPreview">Validar lote</button><button id="impApply" disabled>Importar al borrador</button><button id="impClose">Cerrar</button><p id="impStatus" role="status"></p><pre id="impResults" style="white-space:pre-wrap;overflow-wrap:anywhere"></pre>`;document.body.append(imp);
  let importPlan=null, importing=false, importEpoch=0;
  const impMsg=t=>{$('impStatus').textContent=t;};
  function invalidateImport(){importEpoch++;importPlan=null;$('impApply').disabled=true;$('impResults').textContent='';}
  $('crudImport').onclick=()=>{if(!$('crudForm').hidden){msg('Guarda o cancela la edición primero.');return;}bulk.hidden=true;invalidateImport();$('impCsv').value='';$('impFiles').value='';impMsg('');imp.showModal();};
  $('impTemplate').onclick=()=>{const blob=new Blob(['\uFEFF'+MetooImport.headers.join(';')+'\r\nTEST-001;Producto de ejemplo;jugueteria;Vehículos;50000;TEST-001.jpg;Descripción;Especificaciones\r\n'],{type:'text/csv;charset=utf-8'});const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='metoo-plantilla.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
  $('impCsv').onchange=$('impFiles').onchange=invalidateImport;
  $('impClose').onclick=()=>{if(!importing){invalidateImport();imp.close();}};imp.addEventListener('cancel',e=>{if(importing)e.preventDefault();else invalidateImport();});
  $('impPreview').onclick=async()=>{if(importing)return;invalidateImport();const epoch=importEpoch;try{const csv=$('impCsv').files[0];if(!csv||csv.size>2*1024*1024)throw Error('Selecciona CSV de hasta 2 MiB.');const files=[...$('impFiles').files];const records=MetooImport.parse(new TextDecoder('utf-8',{fatal:true}).decode(await csv.arrayBuffer()));if(epoch!==importEpoch||!rows)return;if(MetooBatchPublisher.pendingPhotos(rows,photos)+records.length>50)throw Error('Máximo 50 fotos nuevas acumuladas por publicación. Publica primero el borrador actual.');const result=MetooImport.validate(records,files,rows.concat(retired),high,normalizeText);$('impResults').textContent=result.errors.length?result.errors.join('\n'):result.items.map(x=>`${x.record.codigo} · ${x.record.nombre} · ${formatCOP(x.record.precio)} · ${x.file.name}`).join('\n');impMsg(`${result.items.length} válidos · ${result.errors.length} con errores · ${result.unused} fotografías sin utilizar.`);if(!result.errors.length){importPlan=result.items;$('impApply').disabled=false;}}catch(e){if(epoch===importEpoch)impMsg(e.message);}};
  $('impApply').onclick=async()=>{if(importing||!importPlan)return;const batch=importPlan,epoch=importEpoch,uid=owner,base=rows,baseHigh=high;if(!confirm(`¿Importar ${batch.length} productos al borrador?`))return;importing=true;for(const id of ['impCsv','impFiles','impPreview','impApply','impClose'])$(id).disabled=true;try{if(await authorized()!==uid)throw Error('Sesión no autorizada.');if(MetooBatchPublisher.pendingPhotos(rows,photos)+batch.length>50)throw Error('Máximo 50 fotografías nuevas acumuladas por publicación.');const staged=[];let bytes=0;for(const photo of photos.values())bytes+=photo.original.size+photo.thumb.blob.size+photo.detail.blob.size;for(const [i,item] of batch.entries()){if(epoch!==importEpoch||rows!==base||owner!==uid)throw Error('Importación cancelada.');impMsg(`Procesando ${i+1}/${batch.length}: ${item.record.codigo}`);const photo=await MetooPhotos.process(item.file);bytes+=photo.original.size+photo.thumb.blob.size+photo.detail.blob.size;if(bytes>450*1024*1024)throw Error('Lote demasiado grande; divide la importación.');staged.push({photo,record:item.record});}if(await authorized()!==uid||epoch!==importEpoch||rows!==base||high!==baseHigh||owner!==uid)throw Error('Sesión o borrador cambió.');for(const {photo,record} of staged){photos.set(photo.path,photo);rows.push({...record,imagen:photo.path,id:++high,disponible:true});}dirty=true;invalidateImport();render();impMsg(`${staged.length} productos importados. Todavía no están publicados.`);}catch(e){impMsg(e.message+' No se agregó ningún producto del lote.');}finally{importing=false;for(const id of ['impCsv','impFiles','impPreview','impClose'])$(id).disabled=false;$('impApply').disabled=true;}};
  let limit=40;
  function render(){ if(!bulk.hidden)refreshBulk(); const q=normalizeText($('crudSearch').value); const matches=rows.filter(p=>normalizeText([p.id,p.codigo,p.nombre,p.categoria].join(' ')).includes(q)); $('crudList').replaceChildren(); for(const p of matches.slice(0,limit)){const r=document.createElement('div');r.className='crud-row';const t=document.createElement('span');t.textContent=`#${p.id} · ${p.codigo} · ${p.nombre} · ${formatCOP(p.precio)}`;const e=document.createElement('button');e.textContent='Editar';e.onclick=()=>edit(p);const a=document.createElement('button');a.textContent='Archivar';a.onclick=()=>{if(!confirm('¿Retirar del próximo catálogo? El ID no se reutilizará.'))return;retired.push(p);rows=rows.filter(x=>x.id!==p.id);dirty=true;clearPhoto();$('crudForm').hidden=true;render();};r.append(t,e,a);$('crudList').append(r);} $('crudMore').hidden=matches.length<=limit; $('crudRetired').replaceChildren(); for(const p of retired){const b=document.createElement('button');b.textContent=`Restaurar #${p.id} ${p.nombre}`;b.onclick=()=>{if(rows.some(x=>normalizeText(x.codigo)===normalizeText(p.codigo))){msg('Código en uso; no se puede restaurar.');return;}rows.push(p);retired=retired.filter(x=>x.id!==p.id);dirty=true;render();};$('crudRetired').append(b);} msg(`${rows.length} productos activos · ${retired.length} retirados · ${dirty?'Cambios en borrador':'Sin cambios'}`); }
  function edit(p){bulk.hidden=true;invalidateBulk();clearPhoto();editing=p?.id??null; $('crudTitle').textContent=p?`Editar #${p.id}`:`Nuevo producto #${high+1}`;for(const [k] of fields)$('crud_'+k).value=p?.[k]??(k==='seccion'?'jugueteria':k==='precio'?0:'');$('crudForm').hidden=false;updateCategories();refreshAi();if(p?.imagen){const photo=photos.get(p.imagen);if(photo)showPhoto(photo);else{const img=document.createElement('img');img.src=p.imagen.replace(/^img\//,'img-webp/')+'.webp';img.alt='Fotografía actual';img.style.maxWidth='160px';preview.append(img);}}if(p)$('crud_codigo').focus();else picker.focus();}
  $('crudOpen').onclick=async()=>{try{const uid=await authorized();if(!uid){alert('Inicia sesión nuevamente.');return;}if(!rows||owner!==uid)init();owner=uid;render();dialog.showModal();refreshAi();}catch{alert('No se pudo verificar la sesión.');}};
  $('crudNew').onclick=()=>{if(high>=9995){msg('Rango de IDs agotado.');return;}edit(null);}; $('crudCancel').onclick=()=>{clearPhoto();$('crudForm').hidden=true;}; $('crudClose').onclick=()=>dialog.close(); $('crudSearch').oninput=()=>{limit=40;render();};$('crudMore').onclick=()=>{limit+=40;render();}; $('crudReset').onclick=()=>{if(confirm('¿Descartar todos los cambios del borrador?')){init();render();}};
  $('crudForm').onsubmit=e=>{e.preventDefault();if(busy){msg('Espera a que termine la fotografía.');return;}const v=Object.fromEntries(fields.map(([k])=>[k,$('crud_'+k).value.trim()]));v.precio=Number(v.precio);if(!MetooAI.validateDraft(v)||!v.codigo||!v.nombre||!v.categoria||normalizeText(v.categoria)==='todos'||!Number.isSafeInteger(v.precio)||v.precio<0||!/^img\/[\p{L}\p{N} _./()-]+\.(jpg|jpeg|png|webp)$/iu.test(v.imagen)||v.imagen.split('/').some(x=>!x||x==='.'||x==='..')){msg('Revisa los campos, precio y ruta de imagen.');return;}if(rows.concat(retired).some(p=>p.id!==editing&&normalizeText(p.codigo)===normalizeText(v.codigo))){msg('Código duplicado.');return;}const duplicates=warnDuplicates(v);if(duplicates.length&&!confirm('Posibles duplicados:\n'+duplicates.map(h=>h.product.codigo+' · '+h.product.nombre+' ('+h.reasons.join(', ')+')').join('\n')+'\n¿Guardar de todas formas?'))return;if(pending){const stagedPaths=new Set(rows.filter(p=>p.id!==editing).map(p=>p.imagen).filter(path=>photos.has(path)));stagedPaths.add(pending.path);if(stagedPaths.size>50){msg('Máximo 50 fotografías nuevas. Publica primero el borrador actual.');return;}}if(editing===null){if(!pending){msg('Selecciona una fotografía nueva.');return;}if(high>=9995)return;rows.push({...v,id:++high,disponible:true});}else{const i=rows.findIndex(p=>p.id===editing);if(i<0)return;rows[i]={...rows[i],...v};}if(pending)photos.set(pending.path,pending);clearPhoto();dirty=true;$('crudForm').hidden=true;render();};
  let publishing=false, publishCache=null;
  dialog.addEventListener('cancel',e=>{if(publishing)e.preventDefault();});
  dialog.addEventListener('close',()=>{if(aiTask){aiTask.abort();aiTask=null;refreshAi();}});
  $('crudPublish').onclick=async()=>{
    if(publishing||busy||importing||!$('crudForm').hidden||!dirty){msg('Guarda o cancela la edición y verifica que haya cambios.');return;}
    if(!confirm('¿Publicar los cambios reales en GitHub y activar Cloudflare Pages?'))return;
    publishing=true;dialog.inert=true;const uid=owner;
    try{
      if(await authorized()!==uid)throw Error('Sesión no autorizada.');
      const baseHigh=Math.max(typeof METOO_LAST_ID==='number'?METOO_LAST_ID:0,...PRODUCTOS.map(p=>p.id),0);
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([PRODUCTOS.map(({disponible,...p})=>p),baseHigh])))),b=>b.toString(16).padStart(2,'0')).join('');
      const manifest={base:hash,rows:JSON.parse(JSON.stringify(rows)),high};
      const entries=MetooBatchPublisher.entriesFor(manifest.rows,photos);
      const cacheKey=JSON.stringify({uid,manifest,paths:entries.map(([p,b])=>[p,b.size])});
      if(!publishCache||publishCache.key!==cacheKey)publishCache={key:cacheKey,receipts:[],finalAttempted:false};
      const cache=publishCache;
      async function post(form){
        if(owner!==uid||!rows)throw Error('La sesión o borrador cambió.');
        const {data,error}=await supabaseClient.auth.getSession();
        if(error||!data.session||data.session.user?.id!==uid)throw Error('Inicia sesión nuevamente.');
        const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),120000);
        try{
          const r=await fetch('/api/publish',{method:'POST',headers:{Authorization:'Bearer '+data.session.access_token},body:form,signal:controller.signal});
          let result;try{result=await r.json();}catch{throw Object.assign(Error('Respuesta no confirmada de GitHub/Cloudflare. Reintenta el lote.'),{status:r.status});}
          if(!r.ok||!result.ok)throw Object.assign(Error(result.error||'Publicación no confirmada.'),{status:r.status});
          return result;
        }finally{clearTimeout(timer);}
      }
      const result=await MetooBatchPublisher.run({manifest,entries,cache,post,progress:msg});
      publishCache=null;
      dirty=false;msg('Commit '+result.commit+' creado. Espera el despliegue en Cloudflare antes de recargar.');alert('GitHub actualizado: '+result.commit+'\nEspera el despliegue de Cloudflare. No edites otro lote hasta recargar la versión nueva.');
      dialog.close();$('crudOpen').disabled=true;
    }catch(e){msg((e.name==='AbortError'?'Se agotó el tiempo de espera.':e.message)+' El borrador se conserva en esta sesión. Pulsa Publicar catálogo para reanudar; si cambió el catálogo remoto, exporta ZIP antes de recargar.');}finally{publishing=false;dialog.inert=false;}
  };
  $('crudExport').onclick=async()=>{try{if(busy||!$('crudForm').hidden){msg('Guarda o cancela la edición antes de exportar.');return;}if(await authorized()!==owner){msg('Sesión no autorizada.');return;}if(!confirm('¿Exportar borrador? Comprueba las imágenes y publica desde GitHub.'))return;const ids=new Set((snapshot?.ids||MODELOS_AGOTADOS).map(Number));const output=rows.map(p=>({...p,disponible:!ids.has(p.id)}));const content=`const TIENDA_CONFIG = ${JSON.stringify(TIENDA_CONFIG,null,2)};\nconst MODELOS_AGOTADOS = ${JSON.stringify([...ids])};\nconst METOO_LAST_ID = ${high};\nconst PRODUCTOS = ${JSON.stringify(output,null,2)};\n`;const entries=[['productos.js',new Blob([content],{type:'text/javascript'})]];for(const path of new Set(rows.map(p=>p.imagen))){const photo=photos.get(path);if(photo)entries.push([path,photo.original],[path.replace(/^img\//,'img-webp/')+'.webp',photo.thumb.blob],[path.replace(/^img\//,'img-detail/')+'.webp',photo.detail.blob]);}const archive=await MetooPhotos.zip(entries);if(await authorized()!==owner||!rows)return;const url=URL.createObjectURL(archive);const a=document.createElement('a');a.href=url;a.download='metoo-catalogo.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);msg('Archivo exportado. El catálogo público todavía no ha cambiado.');}catch{msg('No se pudo exportar. Revisa el tamaño del lote.');}};
  if(supabaseClient) supabaseClient.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){publishCache=null;invalidateImport();if(imp.open)imp.close();undo=null;invalidateBulk();bulk.hidden=true;if(dialog.open)dialog.close();clearPhoto();photos.clear();rows=null;retired=[];dirty=false;owner=null;}});
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
});
