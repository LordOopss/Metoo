const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
process.chdir(root);
const css = 'css/tailwind.min.css';
if (!fs.existsSync(css) || fs.statSync(css).size < 1000) throw Error('Compile Tailwind primero');
const products = vm.runInNewContext(fs.readFileSync('productos.js','utf8') + '\nPRODUCTOS;');
for (const p of products) for (const folder of ['img-webp','img-detail']) {
  const file = p.imagen.replace(/^img\//, folder+'/') + '.webp';
  if (!fs.existsSync(file)) throw Error('Imagen faltante: '+file);
}
const files = ['_headers','robots.txt','sitemap.xml','index.html','admin.html','productos.js','style.css','js','img-webp','img-detail',css,'img/12_pulgadas/001_modelo_001.jpg'];
for (const f of files) if (!fs.existsSync(f)) throw Error('Falta '+f);
const dest = path.join(root,'dist');
fs.rmSync(dest,{recursive:true,force:true});
for (const f of files) { const target=path.join(dest,f); fs.mkdirSync(path.dirname(target),{recursive:true}); fs.cpSync(f,target,{recursive:true}); }
const countFiles=d=>fs.readdirSync(d,{withFileTypes:true}).reduce((n,e)=>n+(e.isDirectory()?countFiles(path.join(d,e.name)):1),0);
if(countFiles(dest)+1>20000) throw Error('Límite operativo de archivos excedido');
console.log(`Despliegue preparado: ${products.length} productos, carpeta dist/`);
// Only admin API endpoints invoke Pages Functions; the public catalog stays static.
fs.writeFileSync(path.join(dest,'_routes.json'),JSON.stringify({version:1,include:['/api/publish','/api/history','/api/ai'],exclude:[]}));
