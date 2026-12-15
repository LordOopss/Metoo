export const securityHeaders={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"};
export const fail=(status,message)=>{throw Object.assign(new Error(message),{status});};
export const json=(data,status=200)=>Response.json(data,{status,headers:securityHeaders});
export const methodNotAllowed=()=>new Response(JSON.stringify({error:'Método no permitido.'}),{status:405,headers:{...securityHeaders,'Content-Type':'application/json','Allow':'POST'}});
export async function boundedBody(request,max,type){
 const ct=request.headers.get('Content-Type')||'';
 if(!type.test(ct))fail(415,'Tipo de solicitud no admitido.');
 const length=request.headers.get('Content-Length');
 if(length!==null&&(!/^\d+$/.test(length)||Number(length)>max))fail(413,'Solicitud demasiado grande.');
 if(!request.body)fail(400,'Solicitud vacía.');
 const reader=request.body.getReader();const chunks=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();fail(413,'Solicitud demasiado grande.');}chunks.push(value);}}finally{reader.releaseLock();}
 if(!size)fail(400,'Solicitud vacía.');
 return new Response(new Blob(chunks),{headers:{'Content-Type':ct}});
}
export function imageOK(path,b){
 const n=b.length;if(n<24)return false;const d=new DataView(b.buffer,b.byteOffset,n);const tag=(i,s)=>i+s.length<=n&&[...s].every((c,j)=>b[i+j]===c.charCodeAt(0));
 let w=0,h=0;const limit=path.startsWith('img-webp/')?800:path.startsWith('img-detail/')?1600:40000000;
 if(/\.webp$/i.test(path)){
  if(!tag(0,'RIFF')||!tag(8,'WEBP')||d.getUint32(4,true)+8!==n)return false;
  let i=12,frames=0;while(i+8<=n){const len=d.getUint32(i+4,true),p=i+8,end=p+len;if(end>n||end+(len%2)>n)return false;
   if(tag(i,'ANIM')||tag(i,'ANMF'))return false;
   if(tag(i,'VP8X')){if(len!==10||(b[p]&2))return false;w=1+b[p+4]+256*b[p+5]+65536*b[p+6];h=1+b[p+7]+256*b[p+8]+65536*b[p+9];}
   if(tag(i,'VP8 ')){if(len<10||!tag(p+3,'\x9d\x01\x2a'))return false;const x=d.getUint16(p+6,true)&16383,y=d.getUint16(p+8,true)&16383;if(w&&(w!==x||h!==y))return false;w=x;h=y;frames++;}
   if(tag(i,'VP8L')){if(len<5||b[p]!==47)return false;const bits=d.getUint32(p+1,true),x=1+(bits&16383),y=1+((bits>>>14)&16383);if(w&&(w!==x||h!==y))return false;w=x;h=y;frames++;}
   i=end+(len%2);
  }if(i!==n||frames!==1)return false;
 }else if(/\.png$/i.test(path)){
  if(![137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v)||!tag(12,'IHDR')||d.getUint32(8)!==13)return false;w=d.getUint32(16);h=d.getUint32(20);let i=8,data=false,end=false;while(i+12<=n){const len=d.getUint32(i);if(len>n-i-12)return false;if(tag(i+4,'IDAT'))data=true;if(tag(i+4,'IEND')){end=len===0&&i+12===n;break;}i+=12+len;}if(!data||!end)return false;
 }else if(/\.jpe?g$/i.test(path)){
  if(b[0]!==255||b[1]!==216||b[n-2]!==255||b[n-1]!==217)return false;let i=2,scan=false;while(i+4<=n){if(b[i++]!==255)return false;while(b[i]===255)i++;const m=b[i++];if(i+2>n)return false;const len=d.getUint16(i);if(len<2||i+len>n)return false;if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(m)){if(len<8)return false;h=d.getUint16(i+3);w=d.getUint16(i+5);}if(m===218){scan=true;break;}i+=len;}if(!scan)return false;
 }else return false;
 return w>0&&h>0&&w*h<=40000000&&Math.max(w,h)<=limit;
}
