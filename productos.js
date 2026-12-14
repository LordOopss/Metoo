// =========================================================
// 1. CONFIGURACIÓN GENERAL DE LA TIENDA
// =========================================================
const TIENDA_CONFIG = {
  whatsappNumero: "573000000000", // Reemplaza con tu número real (ej: 573101234567)
  nombreTienda: "Metoo Baby",
  adminPin: "1234", // Clave de acceso para la pestaña Admin
  precioInteractivas: 0 // Coloca aquí el precio (ej: 380000). Si queda en 0 mostrará "Consultar precio"
};

// =========================================================
// 2. LISTA DE MODELOS AGOTADOS (Por ID interno)
// =========================================================
const MODELOS_AGOTADOS = [];

// =========================================================
// 3. GENERACIÓN AUTOMÁTICA DE LOS 156 PRODUCTOS
// =========================================================
const PRODUCTOS = [];

// A) 132 Bebés Reborn (30 cm, 33 cm, 46 cm, 56 cm)
for (let i = 1; i <= 132; i++) {
  const num = String(i).padStart(3, "0");
  let categoria = "";
  let carpeta = "";
  let precio = 0;
  let descripcion = "";
  let especificaciones = "";

  if (i >= 1 && i <= 21) {
    categoria = "30 cm";
    carpeta = "12_pulgadas";
    precio = 980000;
    descripcion = "Bebé fabricado en silicona platino maciza, súper flexible y suave al tacto, con detalles anatómicos y apariencia muy parecida a un bebé real.";
    especificaciones = "30 cm • Silicona platino súper flexible";
  } else if (i >= 22 && i <= 42) {
    categoria = "33 cm";
    carpeta = "13_pulgadas";
    precio = 1100000;
    descripcion = "Bebé en silicona platino súper flexible, muy parecido a un bebé real. Modelo funcional: se le puede dar agua en su biberón y hace chichí.";
    especificaciones = "33 cm • Silicona platino funcional (toma agua y hace chichí)";
  } else if (i >= 43 && i <= 103) {
    categoria = "46 cm";
    carpeta = "18_pulgadas";
    precio = 430000;
    descripcion = "Bebé Reborn en vinilo siliconado, suave al tacto, acabado realista pintado a mano y cabello sintético injertado.";
    especificaciones = "46 cm • Vinilo siliconado suave • Cabello sintético";
  } else {
    categoria = "56 cm";
    carpeta = "22_pulgadas";
    precio = 450000;
    descripcion = "Bebé Reborn tamaño recién nacido grande en vinilo siliconado, suave al tacto, acabado realista y cabello sintético.";
    especificaciones = "56 cm • Vinilo siliconado suave • Cabello sintético";
  }

  PRODUCTOS.push({
    id: i,
    codigo: num,
    nombre: `Bebé Reborn Modelo #${num} (${categoria})`,
    categoria: categoria,
    precio: precio,
    disponible: !MODELOS_AGOTADOS.includes(i),
    imagen: `img/${carpeta}/${num}_modelo_${num}.jpg`,
    descripcion: descripcion,
    especificaciones: especificaciones
  });
}

// B) 24 Muñecas Interactivas (56 cm aproximadamente)
for (let j = 1; j <= 24; j++) {
  const refNum = String(j).padStart(2, "0");
  const idUnico = 1000 + j;

  PRODUCTOS.push({
    id: idUnico,
    codigo: `Ref ${refNum}`,
    nombre: `Muñeca Interactiva Ref. ${refNum} (56 cm)`,
    categoria: "Interactivas",
    precio: TIENDA_CONFIG.precioInteractivas,
    disponible: !MODELOS_AGOTADOS.includes(idUnico),
    imagen: `img/talking_dolls/Referencia_${refNum}.png`,
    descripcion: "Muñecas interactivas de vinilo siliconado con cabello y una apariencia encantadora. ¡La diversión va más allá de una muñeca tradicional! Pueden llorar, reír y hablar en español, haciendo que el juego de cuidar a su bebé sea mucho más especial.",
    especificaciones: "56 cm aprox. • Vinilo • Cabello sintético • Llora, ríe y habla en español"
  });
}
