// =========================================================
// 1. CONFIGURACIÓN GENERAL DE LA TIENDA
// =========================================================
const TIENDA_CONFIG = {
  whatsappNumero: "573006730679",
  nombreTienda: "Metoo Baby",
  adminPin: "2004.."
};

// =========================================================
// 2. LISTA DE IDs AGOTADOS (Se actualiza desde Admin)
// =========================================================
const MODELOS_AGOTADOS = [];

// =========================================================
// 3. GENERACIÓN AUTOMÁTICA DE LOS 156 MODELOS DEL CATÁLOGO
// =========================================================
const PRODUCTOS = [];

// A) Modelos 001 al 132 (Bebés Reborn y Silicona)
for (let i = 1; i <= 132; i++) {
  const num = String(i).padStart(3, "0");
  let categoria = "";
  let carpeta = "";
  let precio = 0;
  let descripcion = "";
  let especificaciones = "";

  if (i >= 1 && i <= 21) {
    categoria = "30 cm • Silicona";
    carpeta = "12_pulgadas";
    precio = 980000;
    descripcion = "Bebé fabricado en silicona platino maciza, súper flexible y suave al tacto, muy parecido a un bebé real.";
    especificaciones = "30 cm • Silicona platino súper flexible";
  } else if (i >= 22 && i <= 42) {
    categoria = "33 cm • Funcional";
    carpeta = "13_pulgadas";
    precio = 1100000;
    descripcion = "Bebé en silicona platino súper flexible, muy parecido a un bebé real. Modelo funcional: se le da agua y hace chichí.";
    especificaciones = "33 cm • Silicona platino funcional (toma agua y hace chichí)";
  } else if (i >= 43 && i <= 103) {
    categoria = "46 cm • Vinilo";
    carpeta = "18_pulgadas";
    precio = 430000;
    descripcion = "Bebé Reborn en vinilo siliconado, suave al tacto, realista y con cabello sintético.";
    especificaciones = "46 cm • Vinilo siliconado suave • Cabello sintético";
  } else {
    categoria = "56 cm • Vinilo";
    carpeta = "22_pulgadas";
    precio = 450000;
    descripcion = "Bebé Reborn en vinilo siliconado, suave al tacto, realista y con cabello sintético.";
    especificaciones = "56 cm • Vinilo siliconado suave • Cabello sintético";
  }

  PRODUCTOS.push({
    id: i,
    codigo: num,
    nombre: `Bebé Reborn Modelo #${num}`,
    categoria: categoria,
    precio: precio,
    disponible: !MODELOS_AGOTADOS.includes(i),
    imagen: `img/${carpeta}/${num}_modelo_${num}.jpg`,
    descripcion: descripcion,
    especificaciones: especificaciones
  });
}

// B) Modelos 133 al 156 (Muñecas Interactivas - Referencia_01 a Referencia_24)
for (let j = 1; j <= 24; j++) {
  const idReal = 132 + j;
  const refNum = String(j).padStart(2, "0");

  PRODUCTOS.push({
    id: idReal,
    codigo: `REF-${refNum}`,
    nombre: `Muñeca Interactiva Ref. #${refNum}`,
    categoria: "56 cm • Interactivas",
    precio: 480000,
    disponible: !MODELOS_AGOTADOS.includes(idReal),
    imagen: `img/talking_dolls/Referencia_${refNum}.png`,
    descripcion: "Muñecas interactivas de vinilo siliconado con cabello y una apariencia encantadora. ¡La diversión va más allá de una muñeca tradicional! Pueden llorar, reír y hablar en español, haciendo que el juego de cuidar a su bebé sea mucho más especial.",
    especificaciones: "56 cm aprox. • Vinilo • Cabello sintético • Llora, ríe y habla en español"
  });
}
