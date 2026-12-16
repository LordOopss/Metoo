/* Metoo AI 1.1: helpers only, no network activity until the administrator clicks. */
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
  async function jpeg(blob){
    const url=URL.createObjectURL(blob);
    try{
      const img=new Image();img.src=url;await img.decode();
      const canvas=document.createElement('canvas'),scale=Math.min(1,800/Math.max(img.naturalWidth,img.naturalHeight));
      canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
      const ctx=canvas.getContext('2d');if(!ctx)throw Error('No se pudo preparar la foto.');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
      let b=await new Promise(r=>canvas.toBlob(r,'image/jpeg',0.8));
      if(b&&b.size>280*1024)b=await new Promise(r=>canvas.toBlob(r,'image/jpeg',0.55));
      if(!b||b.type!=='image/jpeg'||b.size>280*1024)throw Error('No se pudo reducir la foto para IA. Puedes continuar manualmente.');
      return await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('No se pudo leer la foto.'));reader.readAsDataURL(b);});
    }finally{URL.revokeObjectURL(url);}
  }
  function validateDraft(v){
    const limits={codigo:120,nombre:200,categoria:120,descripcion:10000,especificaciones:10000};
    return ['munecas','jugueteria'].includes(v.seccion)&&Object.entries(limits).every(([k,m])=>typeof v[k]==='string'&&v[k].length<=m&&!/[<>\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(v[k]));
  }
  const api={categories,nextCode,dollName,duplicates,jpeg,validateDraft};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MetooAI=api;
})(typeof window!=='undefined'?window:globalThis);
