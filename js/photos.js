// Local image processing and uncompressed ZIP (UTF-8 paths, CRC32).
window.MetooPhotos = (() => {
  async function process(file) {
    if (!file || !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 20*1024*1024) throw Error('Selecciona JPG, PNG o WebP de hasta 20 MiB.');
    const url=URL.createObjectURL(file), img=new Image();
    try {
      img.src=url; await img.decode();
      if (!img.naturalWidth || !img.naturalHeight || img.naturalWidth*img.naturalHeight>40000000) throw Error('Imagen demasiado grande (máximo 40 megapíxeles).');
      async function encode(max,quality){
        const scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
        const canvas=document.createElement('canvas'); canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
        const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,canvas.width,canvas.height);
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));
        if(!blob||blob.type!=='image/webp')throw Error('Este navegador no permite exportar WebP. Usa Chrome o Edge actualizado.');
        return {blob,width:canvas.width,height:canvas.height};
      }
      const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type];
      return {original:file,thumb:await encode(800,.90),detail:await encode(1600,.95),path:`img/nuevos/${crypto.randomUUID()}.${ext}`};
    } finally {URL.revokeObjectURL(url);}
  }
  const table=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
  function crc(bytes){let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
  async function zip(entries){
    const parts=[],central=[];let offset=0,centralSize=0;
    for(const [name,blob] of entries){const n=new TextEncoder().encode(name),bytes=new Uint8Array(await blob.arrayBuffer()),sum=crc(bytes),size=bytes.length;
      if(offset+size>500*1024*1024)throw Error('Exportación demasiado grande; divide los cambios en lotes.');
      const h=new Uint8Array(30+n.length),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,33,true);v.setUint32(14,sum,true);v.setUint32(18,size,true);v.setUint32(22,size,true);v.setUint16(26,n.length,true);h.set(n,30);
      const c=new Uint8Array(46+n.length),w=new DataView(c.buffer);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint16(14,33,true);w.setUint32(16,sum,true);w.setUint32(20,size,true);w.setUint32(24,size,true);w.setUint16(28,n.length,true);w.setUint32(42,offset,true);c.set(n,46);parts.push(h,bytes);central.push(c);offset+=h.length+size;centralSize+=c.length;
    }
    const end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.length,true);v.setUint16(10,entries.length,true);v.setUint32(12,centralSize,true);v.setUint32(16,offset,true);return new Blob([...parts,...central,end],{type:'application/zip'});
  }
  return {process,zip};
})();
