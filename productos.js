// CONFIGURACIÓN DE LA TIENDA
const TIENDA_CONFIG = {
  // Reemplaza los ceros con tu número de WhatsApp real en Colombia (ej: 573001234567)
  whatsappNumero: "+573006730679",
  nombreTienda: "Metoo Baby"
};

// CATÁLOGO DE PRODUCTOS
// Para agregar uno nuevo, copia y pega un bloque { ... }, cambia el id y los datos.
const PRODUCTOS = [
  {
    id: 1,
    nombre: "Muñeca Metoo Angela Conejita Rosa",
    categoria: "Peluches/Muñecas",
    precio: 85000,
    disponible: true,
    imagen: "img/muneca-angela.jpg",
    descripcion: "Muñeca de trapo original Metoo modelo Angela. Ultra suave, hipoalergénica y perfecta como muñeca de apego desde el nacimiento.",
    especificaciones: "33 cm de alto • 0+ meses • Felpa suave lavable"
  },
  {
    id: 2,
    nombre: "Sonajero Sensorial Conejito Pastel",
    categoria: "Bebés",
    precio: 38000,
    disponible: true,
    imagen: "img/sonajero-conejito.jpg",
    descripcion: "Sonajero ligero de fácil agarre para manitas pequeñas. Estimula el oído y el tacto con texturas suaves y cascabel interno delicado.",
    especificaciones: "16 cm • 0 a 18 meses • Algodón orgánico"
  },
  {
    id: 3,
    nombre: "Set Bloques Didácticos de Madera Pastel",
    categoria: "Niños",
    precio: 72000,
    disponible: true,
    imagen: "img/bloques-madera.jpg",
    descripcion: "30 piezas de madera natural pintadas con tintes no tóxicos en tonos pastel. Ideal para desarrollar motricidad fina y creatividad.",
    especificaciones: "30 piezas • 2+ años • Incluye bolsa de tela"
  },
  {
    id: 4,
    nombre: "Muñeca Metoo Sweet Panda",
    categoria: "Niñas",
    precio: 89000,
    disponible: false,
    imagen: "img/muneca-panda.jpg",
    descripcion: "Adorable muñeca de trapo con gorrito de panda y vestido de tul. Incluye bolsa de regalo original de la marca.",
    especificaciones: "35 cm de alto • Todas las edades • Edición especial"
  },
  {
    id: 5,
    nombre: "Gimnasio de Actividades Nube y Estrellas",
    categoria: "Bebés",
    precio: 165000,
    disponible: true,
    imagen: "img/gimnasio-bebe.jpg",
    descripcion: "Tapete acolchado con arcos suaves y 4 juguetes colgantes desmontables con espejo seguro y mordedor de silicona.",
    especificaciones: "85 x 85 cm • 0 a 12 meses • Lavable en máquina"
  },
  {
    id: 6,
    nombre: "Carrito de Arrastre Zorro del Bosque",
    categoria: "Niños",
    precio: 64000,
    disponible: false,
    imagen: "img/carrito-arrastre.jpg",
    descripcion: "Juguete de arrastre en madera con ruedas silenciosas de goma. Acompaña los primeros pasos fomentando el equilibrio.",
    especificaciones: "18 x 14 cm • 12+ meses • Madera certificada"
  }
];
