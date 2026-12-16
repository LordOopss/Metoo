/* Metoo AI 1.2: helpers only, no network activity until the administrator clicks. */
(function(root){
  'use strict';
  const norm=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const key=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase();
  const definitions={
    toy:{re:/^JUG-(\d+)$/i,prefix:'JUG-',pad:3,base:272},
    reborn:{re:/^(\d+)$/,prefix:'',pad:3,base:132},
    interactive:{re:/^REF-(\d+)$/i,prefix:'REF-',pad:2,base:24}
  };
  function categories(rows){
    return [...new Map(rows.filter(p=>p.categoria&&['munecas','jugueteria'].includes(p.seccion)).map(p=>[JSON.stringify([p.seccion,p.categoria]),{seccion:p.seccion,categoria:p.categoria}])).values()].sort((a,b)=>a.seccion.localeCompare(b.seccion)||a.categoria.localeCompare(b.categoria,'es'));
  }
  function nextCode(rows,high,family){
    const d=definitions[family];if(!d||!Number.isInteger(high))throw Error('Elige una serie de código.');
    const present=new Set(rows.map(p=>p.id));
    // All 428 original IDs are accounted for in the baseline archive. If later
    // IDs are missing, the high-water mark prevents recycling generated codes.
    let max=d.base;
    if(present.size<high)max=Math.max(max,d.base+Math.max(0,high-428));
    for(const p of rows){const m=d.re.exec(String(p.codigo).trim());if(m&&Number.isSafeInteger(Number(m[1])))max=Math.max(max,Number(m[1]));}
    if(max>=999999)throw Error('Serie fuera de rango; escribe el código manualmente.');
    return d.prefix+String(max+1).padStart(d.pad,'0');
  }
  function dollName(code,family){
    return family==='interactive'?'Muñeca Interactiva Ref. #'+code.replace(/^REF-/i,''):family==='reborn'?'Bebé Reborn Modelo #'+code:'';
  }
  const stop=new Set(['de','del','la','el','los','las','con','para','por','en','y','un','una','juguete','toy','set','juego','modelo','ref','bebe','muneca','reborn']);
  const tokens=s=>new Set(norm(s).split(' ').filter(x=>x.length>2&&!stop.has(x)));
  function similarity(a,b){
    if(!a||!b)return 0;if(norm(a)===norm(b))return 1;
    const x=tokens(a),y=tokens(b),common=[...x].filter(t=>y.has(t)).length;
    if(common<2)return 0;return common/Math.max(x.size,y.size);
  }
  function duplicates(v,rows,editing=null,filename=''){
    const base=s=>norm(String(s||'').split('/').pop().replace(/\.[^.]+$/,'').replace(/^\d+[_ -]/,''));
    const f=base(filename);
    return rows.filter(p=>p.id!==editing).map(p=>{
      const reasons=[];
      if(v.codigo&&key(p.codigo)===key(v.codigo))reasons.push('mismo código');
      if(v.imagen&&p.imagen===v.imagen)reasons.push('misma ruta de foto');
      if(f&&f.length>=8&&f===base(p.imagen))reasons.push('mismo nombre de archivo');
      const score=similarity(v.nombre,p.nombre);
      // Reborn names are sequential and naturally similar; only exact names count.
      if(v.nombre&&score===1&&norm(v.nombre)===norm(p.nombre))reasons.push('mismo nombre');
      else if(v.seccion==='jugueteria'&&p.seccion==='jugueteria'&&score>=0.67)reasons.push('nombre parecido');
      return {product:p,reasons,score};
    }).filter(x=>x.reasons.length).sort((a,b)=>b.reasons.length-a.reasons.length||b.score-a.score).slice(0,8);
  }
  // Classification evidence stays in the browser. No existing descriptions, stock,
  // prices, full catalogue or other product fields go to the model.
  const families=['furby','little live pets','magic mixies','purse pets','hot wheels','play doh','rainbow high','baby alive','lego','mega bloks','babycorns','yummiland','squishmallows','transformers','nerf','cry babies','barrel of monkeys','scruff a luvs'];
  const phrase=(hay,needle)=>(' '+hay+' ').includes(' '+needle+' ');
  const generic=new Set(['infantil','infantiles','ninos','ninas','juguetes','juegos','colores','color','rosa','rosado','rosada','azul','verde','morado','pink','blue','baby','girl','boy','kids','mini','grande','pequeno','interactive','interactivo','interactiva','original','deluxe','accesorios','accesorio','pieza','piezas','doll','dolls','playset','little','toys','with','and','the','para','marca','coleccionable']);
  function categoryEvidence(s,rows){
    if(s?.seccion!=='jugueteria'||!s.nombre)return {categoria:'',refs:[],ambiguous:false};
    const n=norm(s.nombre), all=rows.filter(p=>p.seccion==='jugueteria'&&p.categoria&&p.nombre);
    const relevant=all.filter(p=>norm(p.nombre)===n);
    const calc=matches=>{
      const unique=[...new Set(matches.map(p=>p.categoria))];
      return {categoria:unique.length===1?unique[0]:'',refs:matches.slice(0,3).map(p=>({codigo:p.codigo,nombre:p.nombre,categoria:p.categoria})),ambiguous:unique.length>1};
    };
    if(relevant.length)return calc(relevant);
    // A product advertised as an accessory/part must not inherit the category
    // of the main toy just because its brand or model appears in the name.
    if(/\b(accesorios?|fundas?|estuches?|ropa|repuestos?|replacement|cases?)\b/.test(n))return {categoria:'',refs:[],ambiguous:false};
    const family=families.filter(f=>phrase(n,f));
    const relatives=all.filter(p=>family.some(f=>phrase(norm(p.nombre),f)));
    if(relatives.length)return calc(relatives);
    // Require two non-generic, relatively rare words and substantial overlap.
    // A single shared broad brand (Barbie, Disney, etc.) is not enough.
    const terms=new Set([...tokens(n)].filter(t=>!generic.has(t)));
    const freq=new Map();
    for(const p of all)for(const t of tokens(p.nombre))freq.set(t,(freq.get(t)||0)+1);
    const limit=Math.max(4,Math.ceil(all.length*.04));
    const matches=[];
    for(const p of all){
      const ts=new Set([...tokens(p.nombre)].filter(t=>!generic.has(t)));
      const shared=[...terms].filter(t=>ts.has(t)&&freq.get(t)<=limit);
      if(shared.length<2)continue;
      const common=[...terms].filter(t=>ts.has(t)).length;
      const score=common/Math.max(terms.size,ts.size);
      if(score>=.5&&common/Math.min(terms.size,ts.size)>=.75)matches.push({p,score});
    }
    matches.sort((a,b)=>b.score-a.score);
    return calc(matches.filter(m=>m.score>=((matches[0]?.score||0)-.12)).map(m=>m.p));
  }
  // High-specificity visible types only, never infer a function or material.
  const typeRules=[
    [/\b(cocina|utensilios de cocina|ollas de juguete)\b/,'Cocinas y Hogar'],
    [/\b(cochecito|carriola|carrito para munecas)\b/,'Accesorios y Cochecitos'],
    [/\b(bloques de construccion|set de bloques|ladrillos de construccion)\b/,'Construcción y Bloques'],
    [/\b(pista de carreras|pista de autos|pista de coches|pista de carros)\b/,'Vehículos y Pistas'],
    [/\b(figura de accion)\b/,'Figuras y Acción'],
    [/\b(juego de mesa|juego de destreza)\b/,'Juegos de Mesa y Destreza'],
    [/\b(montable|patineta|triciclo)\b/,'Montables y Vehículos'],
    [/\b(kit de maquillaje|kit de unas|set de maquillaje|set de unas)\b/,'Belleza y Accesorios'],
    [/\b(lanzador de agua|pistola de agua|maquina de burbujas)\b/,'Aire Libre y Agua'],
    [/\b(masa para modelar|masa de modelar|plastilina)\b/,'Masas y Manualidades'],
    [/\b(casa de munecas)\b/,'Casas y Playsets']
  ];
  function refineSuggestion(s,rows){
    const evidence=categoryEvidence(s,rows);
    const cats=categories(rows);
    const permitted=c=>cats.some(x=>x.seccion===s.seccion&&x.categoria===c);
    let categoria=s.seccion==='jugueteria'&&s.confianza_categoria==='alta'&&permitted(s.categoria)?s.categoria:'';
    let source=categoria?'Sugerencia visual de IA; confirma manualmente.':'Sin evidencia suficiente; elige manualmente.';
    if(evidence.ambiguous){categoria='';source='Referencias de distintas categorías; elige manualmente.';}
    else if(evidence.categoria&&permitted(evidence.categoria)){categoria=evidence.categoria;source='Coincidencia con una línea o nombre del catálogo. No confirma funciones.';}
    else if(s.seccion==='jugueteria'){
      const visible=typeRules.filter(([re,c])=>permitted(c)&&re.test(norm(s.tipo_visible))).map(([,c])=>c);
      if(visible.length===1){categoria=visible[0];source='Tipo visible y categoría existente; confirma manualmente.';}
      else if(visible.length>1){categoria='';source='El tipo visible admite varias categorías; elige manualmente.';}
    }
    return {...s,categoria,categorySource:source,related:evidence.refs};
  }
  async function jpeg(blob){
    const url=URL.createObjectURL(blob);
    try{
      const img=new Image();img.src=url;await img.decode();
      const canvas=document.createElement('canvas'),scale=Math.min(1,800/Math.max(img.naturalWidth,img.naturalHeight));
      canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
      const ctx=canvas.getContext('2d');if(!ctx)throw Error('No se pudo preparar la foto.');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
      let b;
      for(const quality of [0.92,0.82,0.70,0.55]){b=await new Promise(r=>canvas.toBlob(r,'image/jpeg',quality));if(b&&b.type==='image/jpeg'&&b.size<=280*1024)break;}
      if(!b||b.type!=='image/jpeg'||b.size>280*1024)throw Error('No se pudo reducir la foto para IA. Puedes continuar manualmente.');
      return await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('No se pudo leer la foto.'));reader.readAsDataURL(b);});
    }finally{URL.revokeObjectURL(url);}
  }
  function validateDraft(v){
    const limits={codigo:120,nombre:200,categoria:120,descripcion:10000,especificaciones:10000};
    return ['munecas','jugueteria'].includes(v.seccion)&&Object.entries(limits).every(([k,m])=>typeof v[k]==='string'&&v[k].length<=m&&!/[<>\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(v[k]));
  }
  const api={categories,nextCode,dollName,duplicates,jpeg,validateDraft,categoryEvidence,refineSuggestion};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MetooAI=api;
})(typeof window!=='undefined'?window:globalThis);
