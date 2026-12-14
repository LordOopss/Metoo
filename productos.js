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
// 3. CATÁLOGO COMPLETO: SECCIÓN MUÑECAS + SECCIÓN JUGUETERÍA
// =========================================================
const PRODUCTOS = [];

// A) Modelos 001 al 132 (Bebés Reborn y Silicona - Sección Muñecas)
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
    seccion: "munecas",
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

// B) Modelos 133 al 156 (Muñecas Interactivas - Sección Muñecas)
for (let j = 1; j <= 24; j++) {
  const idReal = 132 + j;
  const refNum = String(j).padStart(2, "0");

  PRODUCTOS.push({
    id: idReal,
    seccion: "munecas",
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

// C) Catálogo de Juguetería (Catalogo_1 y Catalogo_2)
const JUGUETERIA_ITEMS = [
  // Catalogo_1 (001 - 138)
  {
    codigo: "JUG-001",
    nombre: "Barbie Dreamhouse",
    categoria: "Casas y Playsets",
    precio: 1250000,
    imagen: "img/jugueteria/Catalogo_1/001_Barbie_Dreamhouse.png",
    descripcion: "Casa de muñecas de varios pisos con tobogán, piscina y muebles para crear historias llenas de imaginación.",
    especificaciones: "Set de juego • Casas y Playsets"
  },
  {
    codigo: "JUG-002",
    nombre: "Rainbow Dreamers Unicorn Mermaid Dollhouse",
    categoria: "Casas y Playsets",
    precio: 750000,
    imagen: "img/jugueteria/Catalogo_1/002_Rainbow_Dreamers_Unicorn_Mermaid_Dollhouse.png",
    descripcion: "Casa de muñecas de tres pisos inspirada en arcoíris, unicornios y sirenas, con columpio y tobogán.",
    especificaciones: "3 niveles • Temática unicornios y sirenas"
  },
  {
    codigo: "JUG-003",
    nombre: "Bayer Design Cochecito para Muñecas Deportivo Gemelar de 3 Ruedas",
    categoria: "Accesorios y Cochecitos",
    precio: 350000,
    imagen: "img/jugueteria/Catalogo_1/003_Bayer_Design_Cochecito_para_Muñecas_Deportivo_Gemelar_de_3_Ruedas.png",
    descripcion: "Cochecito doble deportivo de tres ruedas para pasear dos muñecas a la vez con canasta inferior y capota.",
    especificaciones: "Formato gemelar • 3 ruedas"
  },
  {
    codigo: "JUG-004",
    nombre: "Set de Utensilios de Cocina Spark Create Imagine",
    categoria: "Cocinas y Hogar",
    precio: 120000,
    imagen: "img/jugueteria/Catalogo_1/004_Set_de_Utensilios_de_Cocina_Spark_Create_Imagine.png",
    descripcion: "Conjunto de ollas, sartenes y utensilios coloridos para jugar a cocinar y estimular el juego de roles.",
    especificaciones: "14 piezas • Juego de cocina infantil"
  },
  {
    codigo: "JUG-005",
    nombre: "Set de ollas y utensilios de cocina Kitchen",
    categoria: "Cocinas y Hogar",
    precio: 140000,
    imagen: "img/jugueteria/Catalogo_1/005_Set_de_ollas_y_utensilios_de_cocina_Kitchen.png",
    descripcion: "Juego de ollas, tapas y utensilios tipo acero inoxidable para recrear recetas en la cocina de juguete.",
    especificaciones: "Ollas y utensilios • Juego de roles"
  },
  {
    codigo: "JUG-006",
    nombre: "Little Live Pets My Really Real Puppy Patches the Beagle",
    categoria: "Mascotas Interactivas",
    precio: 0,
    imagen: "img/jugueteria/Catalogo_1/006_Little_Live_Pets_My_Really_Real_Puppy_Patches_the_Beagle.png",
    descripcion: "Cachorro beagle interactivo de peluche suave con más de 60 sonidos y reacciones, ojos que parpadean y biberón.",
    especificaciones: "60+ sonidos y reacciones • Incluye transportadora/cama"
  },
  {
    codigo: "JUG-007",
    nombre: "Rainbow High Creative Crystals Bella Parker",
    categoria: "Muñecas de Moda",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_1/007_Rainbow_High_Creative_Crystals_Bella_Parker.png",
    descripcion: "Muñeca de moda articulada en tonos rosados con kit de resina para moldear accesorios de cristal para ella y para ti.",
    especificaciones: "Muñeca de moda + 5 accesorios DIY de cristal"
  },
  {
    codigo: "JUG-008",
    nombre: "Rainbow High Creative Crystals Skyler Bradshaw",
    categoria: "Muñecas de Moda",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_1/008_Rainbow_High_Creative_Crystals_Skyler_Bradshaw.png",
    descripcion: "Muñeca de moda en estilo azul con moldes y resina para crear piezas de cristal brillantes y combinar looks.",
    especificaciones: "Muñeca de moda + accesorios de cristal"
  },
  {
    codigo: "JUG-009",
    nombre: "Rainbow High Creative Crystals Violet Willow",
    categoria: "Muñecas de Moda",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_1/009_Rainbow_High_Creative_Crystals_Violet_Willow.png",
    descripcion: "Muñeca de moda en tonos morados y lavanda con accesorios moldeables de cristal para personalizar su estilo.",
    especificaciones: "Muñeca de moda + accesorios de cristal"
  },
  {
    codigo: "JUG-010",
    nombre: "Muñeca interactiva Babycorns Serie 1",
    categoria: "Muñecas Sorpresa",
    precio: 130000,
    imagen: "img/jugueteria/Catalogo_1/010_Muñeca_interactiva_Babycorns_Serie_1.png",
    descripcion: "Bebé sorpresa interactivo con reacciones, accesorios de cuidado y múltiples sorpresas en su cuna mágica.",
    especificaciones: "Serie 1 • Muñeco bebé interactivo"
  },
  {
    codigo: "JUG-011",
    nombre: "Muñeca interactiva Serie 1 Pequeña Echo",
    categoria: "Muñecas Sorpresa",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_1/011_Muñeca_interactiva_Serie_1_Pequeña_Echo.png",
    descripcion: "Mini muñeca bebé Echo de la serie Babycorns con chupete, mantita y sorpresas ocultas para cuidar y coleccionar.",
    especificaciones: "Serie 1 • Formato pequeño con accesorios"
  },
  {
    codigo: "JUG-012",
    nombre: "Baby Alive Lil Dreamer Snoozer Bear Sleepy Boy",
    categoria: "Bebés y Cuidado",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_1/012_Baby_Alive_Lil_Dreamer_Snoozer_Bear_Sleepy_Boy.png",
    descripcion: "Bebé de pijamada con chupete que abre y cierra los ojos al jugar a la hora de dormir, ideal para juegos de cuidado.",
    especificaciones: "28 cm aprox. • Ojos que cierran con chupete"
  },
  {
    codigo: "JUG-013",
    nombre: "Mochilas Lanzador De Agua de Unicornio",
    categoria: "Aire Libre y Agua",
    precio: 50000,
    imagen: "img/jugueteria/Catalogo_1/013_Mochilas_Lanzador_De_Agua_de_Unicornio.png",
    descripcion: "Mochila depósito con pistola lanzadora de agua con diseño de unicornio para juegos al aire libre y días soleados.",
    especificaciones: "Mochila + lanzador de agua"
  },
  {
    codigo: "JUG-014",
    nombre: "Barbie Camión de Limonada de Playa BARBIE",
    categoria: "Casas y Playsets",
    precio: 0,
    imagen: "img/jugueteria/Catalogo_1/014_Barbie_Camión_de_Limonada_de_Playa_BARBIE.png",
    descripcion: "Camión temático de limonada de playa para recrear puestos refrescantes y aventuras de verano.",
    especificaciones: "Vehículo temático • Juego de roles"
  },
  {
    codigo: "JUG-015",
    nombre: "Disney Munchlings Dumpling Cart",
    categoria: "Casas y Playsets",
    precio: 50000,
    imagen: "img/jugueteria/Catalogo_1/015_Disney_Munchlings_Dumpling_Cart.png",
    descripcion: "Carrito de comida inspirada en personajes Disney con figuras coleccionables perfumadas y accesorios de juego.",
    especificaciones: "Carrito + figuras coleccionables con aroma"
  },
  {
    codigo: "JUG-016",
    nombre: "Avión Montable Kiddieland Disney Stitch",
    categoria: "Montables y Vehículos",
    precio: 0,
    imagen: "img/jugueteria/Catalogo_1/016_Avión_Montable_Kiddieland_Disney_Stitch.png",
    descripcion: "Avión montable infantil con diseño de Stitch, luces y sonidos divertidos para primeros desplazamientos.",
    especificaciones: "Montable infantil • Luces y sonidos"
  },
  {
    codigo: "JUG-017",
    nombre: "Muñeca de Gabby Girl",
    categoria: "Muñecas de Moda",
    precio: 130000,
    imagen: "img/jugueteria/Catalogo_1/017_Muñeca_de_Gabby_Girl.png",
    descripcion: "Muñeca de Gabby con su atuendo característico y orejas de gato removibles para recrear las historias de la serie.",
    especificaciones: "Orejas removibles • Gabby's Dollhouse"
  },
  {
    codigo: "JUG-018",
    nombre: "Disney Junior Minnie Mouse Juego de Cocina",
    categoria: "Cocinas y Hogar",
    precio: 550000,
    imagen: "img/jugueteria/Catalogo_1/018_Disney_Junior_Minnie_Mouse_Juego_de_Cocina.png",
    descripcion: "Cocina infantil de Minnie Mouse con accesorios y detalles temáticos para preparar comidas imaginarias.",
    especificaciones: "Set de cocina • Temática Minnie Mouse"
  },
  {
    codigo: "JUG-019",
    nombre: "Baby Alive Glo Pixies Minis Carry n Care Collar Sugar Sprinkle",
    categoria: "Muñecas Sorpresa",
    precio: 100000,
    imagen: "img/jugueteria/Catalogo_1/019_Baby_Alive_Glo_Pixies_Minis_Carry_n_Care_Collar_Sugar_Sprinkle.png",
    descripcion: "Mini hada Sugar Sprinkle con collar portátil y dijes brillantes para llevar la diversión a todas partes.",
    especificaciones: "Mini muñeca + collar y dijes"
  },
  {
    codigo: "JUG-020",
    nombre: "Bola de Cristal Mágica de Magic Mixies",
    categoria: "Mascotas Interactivas",
    precio: 280000,
    imagen: "img/jugueteria/Catalogo_1/020_Bola_de_Cristal_Mágica_de_Magic_Mixies.png",
    descripcion: "Bola de cristal interactiva con varita, luces, sonidos y efectos mágicos para revelar una mascota de peluche.",
    especificaciones: "Varita mágica + luces y efectos"
  },
  {
    codigo: "JUG-021",
    nombre: "Purse Pets Disney Minnie",
    categoria: "Mascotas Interactivas",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_1/021_Purse_Pets_Disney_Minnie.png",
    descripcion: "Bolso mascota interactivo de Minnie con ojos que parpadean, sonidos y reacciones para llevar como cartera.",
    especificaciones: "Bolso interactivo • 30+ sonidos y reacciones"
  },
  {
    codigo: "JUG-022",
    nombre: "Purse Pets Fierce Fox",
    categoria: "Mascotas Interactivas",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_1/022_Purse_Pets_Fierce_Fox.png",
    descripcion: "Bolso mascota interactivo con forma de zorro que parpadea, emite sonidos y reacciona al tacto.",
    especificaciones: "Bolso interactivo • 25+ sonidos y reacciones"
  },
  {
    codigo: "JUG-023",
    nombre: "Mattel Muñeca Disney Princess Aurora",
    categoria: "Muñecas de Moda",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_1/023_Mattel_Muñeca_Disney_Princess_Aurora.png",
    descripcion: "Muñeca de la Princesa Aurora con vestido brillante inspirado en su traje clásico y tiara.",
    especificaciones: "Disney Princess • Mattel"
  },
  {
    codigo: "JUG-024",
    nombre: "Disney Descendants el Aumento de la Muñeca de Moda Roja",
    categoria: "Muñecas de Moda",
    precio: 130000,
    imagen: "img/jugueteria/Catalogo_1/024_Disney_Descendants_el_Aumento_de_la_Muñeca_de_Moda_Roja.png",
    descripcion: "Muñeca de moda inspirada en Red de Descendants con atuendo llamativo y accesorios para jugar.",
    especificaciones: "Disney Descendants • Muñeca de moda"
  },
  {
    codigo: "JUG-025",
    nombre: "XSHOT Water Blaster Fast",
    categoria: "Aire Libre y Agua",
    precio: 40000,
    imagen: "img/jugueteria/Catalogo_1/025_XSHOT_Water_Blaster_Fast.png",
    descripcion: "Lanzador de agua de recarga rápida con diseño colorido para juegos refrescantes al aire libre.",
    especificaciones: "Tanque 500 mL • Alcance hasta 10 m"
  },
  {
    codigo: "JUG-026",
    nombre: "Barbie Skipper con cochecito y bebé",
    categoria: "Bebés y Cuidado",
    precio: 0,
    imagen: "img/jugueteria/Catalogo_1/026_Barbie_Skipper_con_cochecito_y_bebé.png",
    descripcion: "Set de Skipper con muñeco bebé, cochecito y accesorios para recrear historias de cuidado y paseo.",
    especificaciones: "Muñeca + bebé + cochecito y accesorios"
  },
  {
    codigo: "JUG-027",
    nombre: "Yummiland Callie Birthday Cake",
    categoria: "Muñecas Sorpresa",
    precio: 70000,
    imagen: "img/jugueteria/Catalogo_1/027_Yummiland_Callie_Birthday_Cake.png",
    descripcion: "Muñeca coleccionable Callie Birthday Cake con temática dulce e incluye brillo labial para jugar y crear.",
    especificaciones: "Incluye brillo labial • Serie Yummiland"
  },
  {
    codigo: "JUG-028",
    nombre: "Yummiland Muñeca Lipgloss Rory",
    categoria: "Muñecas Sorpresa",
    precio: 70000,
    imagen: "img/jugueteria/Catalogo_1/028_Yummiland_Muñeca_Lipgloss_Rory.png",
    descripcion: "Muñeca Rory de Yummiland con estilo colorido y brillo labial incluido para coleccionar.",
    especificaciones: "Incluye brillo labial • Serie Yummiland"
  },
  {
    codigo: "JUG-029",
    nombre: "LOL Surprise Muñeca de Moda Tweens Surprise",
    categoria: "Muñecas Sorpresa",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_1/029_LOL_Surprise_Muñeca_de_Moda_Tweens_Surprise.png",
    descripcion: "Set de moda Tweens con sorpresas, cambios de look y accesorios para combinar estilos.",
    especificaciones: "20 sorpresas • Intercambio de estilos"
  },
  {
    codigo: "JUG-030",
    nombre: "LOL Surprise Muñeca de Moda Tweens Surprise",
    categoria: "Muñecas Sorpresa",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_1/030_LOL_Surprise_Muñeca_de_Moda_Tweens_Surprise.png",
    descripcion: "Muñeca Tweens con sorpresas de moda, peinados y accesorios para armar conjuntos variados.",
    especificaciones: "LOL Surprise Tweens • Set de moda"
  },
  {
    codigo: "JUG-031",
    nombre: "Pig Party Bus Push Car Pie",
    categoria: "Montables y Vehículos",
    precio: 220000,
    imagen: "img/jugueteria/Catalogo_1/031_Pig_Party_Bus_Push_Car_Pie.png",
    descripcion: "Correpasillos montable tipo autobús de Peppa Pig con volante, sonidos musicales y espacio de guardado.",
    especificaciones: "Montable con sonidos • Temática Peppa Pig"
  },
  {
    codigo: "JUG-032",
    nombre: "Naturalistas Dayna Icon Juego de Salón",
    categoria: "Casas y Playsets",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_1/032_Naturalistas_Dayna_Icon_Juego_de_Salón.png",
    descripcion: "Set de salón de belleza con muñeca Dayna de cabello rizado, silla, lavabo y accesorios para peinar.",
    especificaciones: "23 piezas • Incluye muñeca Dayna"
  },
  {
    codigo: "JUG-033",
    nombre: "My Sweet Love Muñeco Bebé Suave",
    categoria: "Bebés y Cuidado",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_1/033_My_Sweet_Love_Muñeco_Bebé_Suave.png",
    descripcion: "Muñeco bebé de cuerpo suave y cabeza de vinilo con ropa cómoda para abrazar y jugar.",
    especificaciones: "Cuerpo suave • Juego de cuidado"
  },
  {
    codigo: "JUG-034",
    nombre: "Bluey's Celebration Home",
    categoria: "Casas y Playsets",
    precio: 280000,
    imagen: "img/jugueteria/Catalogo_1/034_Bluey_s_Celebration_Home.png",
    descripcion: "Casa de fiesta de Bluey con varios ambientes, figuras y accesorios para recrear celebraciones de la serie.",
    especificaciones: "11 piezas • Temática Bluey"
  },
  {
    codigo: "JUG-035",
    nombre: "Barbie Muñeca Dream Besties Renee Posable Roller Skating Fashion Doll",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_1/035_Barbie_Muñeca_Dream_Besties_Renee_Posable_Roller_Skating_Fashion_Doll.png",
    descripcion: "Muñeca Renee articulada de patinaje con patines, bolso y accesorios de moda para crear poses dinámicas.",
    especificaciones: "Muñeca articulada • Patines y accesorios"
  },
  {
    codigo: "JUG-036",
    nombre: "Barbie Dream Besties Muñeca Daisy Jean Posable Muñeca",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_1/036_Barbie_Dream_Besties_Muñeca_Daisy_Jean_Posable_Muñeca.png",
    descripcion: "Muñeca Daisy Jean articulada con estilo musical, audífonos y accesorios para imaginar aventuras.",
    especificaciones: "Muñeca articulada • Accesorios incluidos"
  },
  {
    codigo: "JUG-037",
    nombre: "Barbie Muñeca Dream Besties Malibu muñeca de moda de patinaje sobre ruedas",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_1/037_Barbie_Muñeca_Dream_Besties_Malibu_muñeca_de_moda_de_patinaje_sobre_ruedas.png",
    descripcion: "Muñeca Malibu articulada con patines sobre ruedas, estilo veraniego y complementos de moda.",
    especificaciones: "Muñeca articulada • Patines y complementos"
  },
  {
    codigo: "JUG-038",
    nombre: "Barbie Muñeca de gimnasia",
    categoria: "Muñecas de Moda",
    precio: 190000,
    imagen: "img/jugueteria/Catalogo_1/038_Barbie_Muñeca_de_gimnasia.png",
    descripcion: "Muñeca gimnasta flexible con viga de equilibrio, trofeo, medalla y accesorios deportivos.",
    especificaciones: "Articulaciones flexibles • Viga y accesorios"
  },
  {
    codigo: "JUG-039",
    nombre: "Barbie Dream Besties Teresa Posable Roller Skating Fashion Doll",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_1/039_Barbie_Dream_Besties_Teresa_Posable_Roller_Skating_Fashion_Doll.png",
    descripcion: "Muñeca Teresa articulada con patines rojos, cámara y accesorios para recrear salidas de patinaje.",
    especificaciones: "Muñeca articulada • Patines y accesorios"
  },
  {
    codigo: "JUG-040",
    nombre: "Barbie Fashionistas Doll #238",
    categoria: "Muñecas de Moda",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_1/040_Barbie_Fashionistas_Doll_238.png",
    descripcion: "Muñeca Barbie Fashionistas con look moderno y accesorios a juego para inventar historias de moda.",
    especificaciones: "Barbie Fashionistas • Look moderno"
  },
  {
    codigo: "JUG-041",
    nombre: "Mattel Muñeca de princesa Moana de Disney",
    categoria: "Muñecas de Moda",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_1/041_Mattel_Muñeca_de_princesa_Moana_de_Disney.png",
    descripcion: "Muñeca de Moana con cabello largo ondulado, collar y conjunto inspirado en la película.",
    especificaciones: "Disney Princess • Mattel"
  },
  {
    codigo: "JUG-042",
    nombre: "Mattel Muñeca Disney Princess Cenicienta",
    categoria: "Muñecas de Moda",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_1/042_Mattel_Muñeca_Disney_Princess_Cenicienta.png",
    descripcion: "Muñeca de Cenicienta con vestido azul brillante, tiara y zapatillas para juegos de cuento.",
    especificaciones: "Disney Princess • Mattel"
  },
  {
    codigo: "JUG-043",
    nombre: "Fingerlings Juego interactivo de bebé mono",
    categoria: "Mascotas Interactivas",
    precio: 90000,
    imagen: "img/jugueteria/Catalogo_1/043_Fingerlings_Juego_interactivo_de_bebé_mono.png",
    descripcion: "Bebé mono interactivo con silla, mantita y accesorios de cuidado para jugar y reaccionar.",
    especificaciones: "Incluye silla y accesorios de cuidado"
  },
  {
    codigo: "JUG-044",
    nombre: "Disney The Little Mermaid ¡El caldero místico de Ursula",
    categoria: "Casas y Playsets",
    precio: 110000,
    imagen: "img/jugueteria/Catalogo_1/044_Disney_The_Little_Mermaid_El_caldero_místico_de_Ursula.png",
    descripcion: "Caldero mágico de La Sirenita con luces, sonidos y accesorios inspirados en el mundo submarino.",
    especificaciones: "Luces y sonidos • Accesorios incluidos"
  },
  {
    codigo: "JUG-045",
    nombre: "Just Play Disney Munchlings - Juego de carrito de dulces",
    categoria: "Casas y Playsets",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_1/045_Just_Play_Disney_Munchlings_-_Juego_de_carrito_de_dulces.png",
    descripcion: "Carrito de dulces con figuras perfumadas de Disney Munchlings, pinzas y bandejas para servir.",
    especificaciones: "10 piezas • Figuras con aroma dulce"
  },
  {
    codigo: "JUG-046",
    nombre: "Gabby's Dollhouse: The Movie, Sing & Shine Mermaid Gabby",
    categoria: "Muñecas de Moda",
    precio: 260000,
    imagen: "img/jugueteria/Catalogo_1/046_Gabby_s_Dollhouse_The_Movie_Sing_Shine_Mermaid_Gabby.png",
    descripcion: "Muñeca sirena Gabby con luces, sonidos y cola mágica que cambia de color con el agua tibia.",
    especificaciones: "Luces y sonidos • Cola que cambia de color"
  },
  {
    codigo: "JUG-047",
    nombre: "Gabby's Dollhouse, Cakey's - Juego de batido de frutas para balcón",
    categoria: "Casas y Playsets",
    precio: 90000,
    imagen: "img/jugueteria/Catalogo_1/047_Gabby_s_Dollhouse_Cakey_s_-_Juego_de_batido_de_frutas_para_balcón.png",
    descripcion: "Set de balcón de Cakey Cat con batidos y accesorios para ampliar el mundo de Gabby's Dollhouse.",
    especificaciones: "Set temático • Compatible con Dollhouse"
  },
  {
    codigo: "JUG-048",
    nombre: "Unicorn Academy, Sophia & Light Magic Wildstar",
    categoria: "Mascotas Interactivas",
    precio: 140000,
    imagen: "img/jugueteria/Catalogo_1/048_Unicorn_Academy_Sophia_Light_Magic_Wildstar.png",
    descripcion: "Muñeca Sophia junto a su unicornio Wildstar con efectos de luz mágica para recrear aventuras de Unicorn Academy.",
    especificaciones: "Muñeca + unicornio con luces"
  },
  {
    codigo: "JUG-049",
    nombre: "LOL Surprise OMG Eye Spy - Hada",
    categoria: "Muñecas Sorpresa",
    precio: 180000,
    imagen: "img/jugueteria/Catalogo_1/049_LOL_Surprise_OMG_Eye_Spy_-_Hada.png",
    descripcion: "Muñeca hada con sorpresas ocultas, lupa mágica y dos cambios de look para descubrir.",
    especificaciones: "15+ sorpresas • 2 looks en 1"
  },
  {
    codigo: "JUG-050",
    nombre: "Gabby's Dollhouse, Gabby Girl On-The-Go",
    categoria: "Muñecas de Moda",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_1/050_Gabby_s_Dollhouse_Gabby_Girl_On-The-Go.png",
    descripcion: "Versión portátil de Gabby Girl lista para acompañar cada juego diario y aventura.",
    especificaciones: "Formato portátil • Gabby's Dollhouse"
  },
  {
    codigo: "JUG-051",
    nombre: "Cry Babies Daycare Jenna",
    categoria: "Bebés y Cuidado",
    precio: 180000,
    imagen: "img/jugueteria/Catalogo_1/051_Cry_Babies_Daycare_Jenna.png",
    descripcion: "Bebé Jenna de Cry Babies con traje tierno, biberón y reacciones características para jugar a cuidarla.",
    especificaciones: "Incluye biberón • Juego de cuidado"
  },
  {
    codigo: "JUG-052",
    nombre: "LEGO Classic Caja de Ladrillos",
    categoria: "Construcción y Bloques",
    precio: 190000,
    imagen: "img/jugueteria/Catalogo_1/052_LEGO_Classic_Caja_de_Ladrillos.png",
    descripcion: "Caja surtida de ladrillos LEGO Classic de colores variados para armar vehículos, animales y figuras libres.",
    especificaciones: "484 piezas • Caja organizadora"
  },
  {
    codigo: "JUG-053",
    nombre: "Tamagotchi Original",
    categoria: "Mascotas Interactivas",
    precio: 110000,
    imagen: "img/jugueteria/Catalogo_1/053_Tamagotchi_Original.png",
    descripcion: "Mascota virtual clásica de bolsillo para alimentar, jugar y cuidar en cualquier momento.",
    especificaciones: "Mascota virtual • Llavero portátil"
  },
  {
    codigo: "JUG-054",
    nombre: "BLDR Hello Kitty and Friends, Hello Kitty Dream Cafe Building Set",
    categoria: "Construcción y Bloques",
    precio: 100000,
    imagen: "img/jugueteria/Catalogo_1/054_BLDR_Hello_Kitty_and_Friends_Hello_Kitty_Dream_Cafe_Building_Set.png",
    descripcion: "Set de construcción de cafetería de Hello Kitty con bloques y detalles dulces para armar y jugar.",
    especificaciones: "Set de construcción • Temática Hello Kitty"
  },
  {
    codigo: "JUG-055",
    nombre: "Cry Babies Playtime Chloe - Juego de cocina con muñeca coleccionable",
    categoria: "Cocinas y Hogar",
    precio: 80000,
    imagen: "img/jugueteria/Catalogo_1/055_Cry_Babies_Playtime_Chloe_-_Juego_de_cocina_con_muñeca_coleccionable.png",
    descripcion: "Mini set de cocina con muñeca coleccionable Chloe para preparar meriendas y jugar en espacios pequeños.",
    especificaciones: "Incluye muñeca Chloe + mini cocina"
  },
  {
    codigo: "JUG-056",
    nombre: "Squishmallows Original Sanrio Hello Kitty",
    categoria: "Peluches y Bebés",
    precio: 90000,
    imagen: "img/jugueteria/Catalogo_1/056_Squishmallows_Original_Sanrio_Hello_Kitty.png",
    descripcion: "Peluche Squishmallows original de Hello Kitty ultra suave y esponjoso para abrazar y coleccionar.",
    especificaciones: "Peluche suave • Original Sanrio"
  },
  {
    codigo: "JUG-057",
    nombre: "Furby interactive toy",
    categoria: "Mascotas Interactivas",
    precio: 410000,
    imagen: "img/jugueteria/Catalogo_1/057_Furby_interactive_toy.png",
    descripcion: "Juguete interactivo Furby con luces, movimientos, frases y juegos activados por voz y tacto.",
    especificaciones: "Juguete interactivo • Sonidos y luces"
  },
  {
    codigo: "JUG-058",
    nombre: "Juego Just Play Doc McStuffins",
    categoria: "Casas y Playsets",
    precio: 90000,
    imagen: "img/jugueteria/Catalogo_1/058_Juego_Just_Play_Doc_McStuffins.png",
    descripcion: "Set médico inspirada en Doc McStuffins con accesorios para revisar y cuidar muñecos y peluches.",
    especificaciones: "Juego de roles médico • Accesorios incluidos"
  },
  {
    codigo: "JUG-059",
    nombre: "Miraculous Rena Rouge fashion doll",
    categoria: "Muñecas de Moda",
    precio: 130000,
    imagen: "img/jugueteria/Catalogo_1/059_Miraculous_Rena_Rouge_fashion_doll.png",
    descripcion: "Muñeca articulada de Rena Rouge con su traje heroico, kwami y accesorios de la serie Miraculous.",
    especificaciones: "Muñeca articulada • Incluye kwami y accesorios"
  },
  {
    codigo: "JUG-060",
    nombre: "Miraculous Cat Noir Fashion Doll",
    categoria: "Muñecas de Moda",
    precio: 130000,
    imagen: "img/jugueteria/Catalogo_1/060_Miraculous_Cat_Noir_Fashion_Doll.png",
    descripcion: "Muñeca articulada de Cat Noir con traje negro, bastón y accesorios para recrear misiones heroicas.",
    especificaciones: "Muñeca articulada • Accesorios incluidos"
  },
  {
    codigo: "JUG-061",
    nombre: "Na! Na! Na! Surprise Glam Series Alice Hops",
    categoria: "Muñecas Sorpresa",
    precio: 100000,
    imagen: "img/jugueteria/Catalogo_1/061_Na_Na_Na_Surprise_Glam_Series_Alice_Hops.png",
    descripcion: "Muñeca suave Alice Hops con gorro de conejo y bolso temático para llevar y jugar.",
    especificaciones: "Glam Series • Incluye bolso de conejo"
  },
  {
    codigo: "JUG-062",
    nombre: "Na! Na! Na! Surprise Teens Lila Lamb fashion doll",
    categoria: "Muñecas de Moda",
    precio: 120000,
    imagen: "img/jugueteria/Catalogo_1/062_Na_Na_Na_Surprise_Teens_Lila_Lamb_fashion_doll.png",
    descripcion: "Muñeca Lila Lamb con cabello largo rosado, gorro afelpado y cepillo para peinar.",
    especificaciones: "Teens Serie 2 • Incluye cepillo y gorro"
  },
  {
    codigo: "JUG-063",
    nombre: "Gabby Dollhouse Orejas Mágicas",
    categoria: "Casas y Playsets",
    precio: 115000,
    imagen: "img/jugueteria/Catalogo_1/063_Gabby_Dollhouse_Orejas_Mágicas.png",
    descripcion: "Diadema interactiva con orejas de gato de Gabby's Dollhouse que activa luces y sonidos divertidos.",
    especificaciones: "Luces y sonidos • Talla infantil"
  },
  {
    codigo: "JUG-064",
    nombre: "Cookeez Makery Yum Yumz Twin Pack",
    categoria: "Muñecas Sorpresa",
    precio: 90000,
    imagen: "img/jugueteria/Catalogo_1/064_Cookeez_Makery_Yum_Yumz_Twin_Pack.png",
    descripcion: "Paquete doble de personajes dulces coleccionables con aroma agradable para descubrir y jugar.",
    especificaciones: "Twin Pack • Personajes perfumados"
  },
  {
    codigo: "JUG-065",
    nombre: "Polly Pocket Paquete de Salpicaduras de Batidos",
    categoria: "Casas y Playsets",
    precio: 190000,
    imagen: "img/jugueteria/Catalogo_1/065_Polly_Pocket_Paquete_de_Salpicaduras_de_Batidos.png",
    descripcion: "Set acuático de Polly Pocket con tobogán, piscina, mini muñecas y atuendos para cambiar.",
    especificaciones: "20+ piezas • Zona de agua y batidos"
  },
  {
    codigo: "JUG-066",
    nombre: "Fantasy Funland Park Polly Pocket Mattel",
    categoria: "Casas y Playsets",
    precio: 190000,
    imagen: "img/jugueteria/Catalogo_1/066_Fantasy_Funland_Park_Polly_Pocket_Mattel.png",
    descripcion: "Parque temático de fantasía con múltiples zonas de juego, tobogán, carrusel y mini accesorios.",
    especificaciones: "25+ piezas • 10 zonas de juego"
  },
  {
    codigo: "JUG-067",
    nombre: "Pinypon Fiesta Neon Doll",
    categoria: "Muñecas Sorpresa",
    precio: 380000,
    imagen: "img/jugueteria/Catalogo_1/067_Pinypon_Fiesta_Neon_Doll.png",
    descripcion: "Set de fiesta neón de Pinypon con estuche, personajes y piezas intercambiables para armar escenas.",
    especificaciones: "Edición Neon Party • Piezas intercambiables"
  },
  {
    codigo: "JUG-068",
    nombre: "Muñecas Y Set De Juego Polly Pocket, Avión De Kitty Airways",
    categoria: "Casas y Playsets",
    precio: 190000,
    imagen: "img/jugueteria/Catalogo_1/068_Muñecas_Y_Set_De_Juego_Polly_Pocket_Avión_De_Kitty_Airways.png",
    descripcion: "Avión portátil en forma de gatito que se abre para revelar cabinas, asientos y accesorios de viaje.",
    especificaciones: "20 piezas • Avión plegable con asa"
  },
  {
    codigo: "JUG-069",
    nombre: "Muñecas Disney Encanto Mirabel E Isabela Creación De Moda",
    categoria: "Muñecas de Moda",
    precio: 250000,
    imagen: "img/jugueteria/Catalogo_1/069_Muñecas_Disney_Encanto_Mirabel_E_Isabela_Creación_De_Moda.png",
    descripcion: "Set de Mirabel e Isabela de Encanto con máquina de coser de juguete y accesorios para personalizar atuendos.",
    especificaciones: "2 muñecas + máquina de coser y accesorios"
  },
  {
    codigo: "JUG-070",
    nombre: "Set Muñeca Mirabel Disney Encanto Original Con Accesorios",
    categoria: "Casas y Playsets",
    precio: 260000,
    imagen: "img/jugueteria/Catalogo_1/070_Set_Muñeca_Mirabel_Disney_Encanto_Original_Con_Accesorios.png",
    descripcion: "Habitación de juego de Mirabel con muebles, detalles mágicos y accesorios para recrear momentos de Encanto.",
    especificaciones: "8 piezas • Incluye figura de Mirabel"
  },
  {
    codigo: "JUG-071",
    nombre: "Muñeca Kindi Kids Rainbow Kate 10 Snack Time Friends",
    categoria: "Bebés y Cuidado",
    precio: 230000,
    imagen: "img/jugueteria/Catalogo_1/071_Muñeca_Kindi_Kids_Rainbow_Kate_10_Snack_Time_Friends.png",
    descripcion: "Muñeca Rainbow Kate con cabeza que se balancea y accesorios de merienda para simular que toma y come.",
    especificaciones: "Cabeza con movimiento • Accesorios de merienda"
  },
  {
    codigo: "JUG-072",
    nombre: "Kindi Kids Shiver 'n' Shake Rainbow Kate interactive doll.",
    categoria: "Bebés y Cuidado",
    precio: 280000,
    imagen: "img/jugueteria/Catalogo_1/072_Kindi_Kids_Shiver_n_Shake_Rainbow_Kate_interactive_doll.png",
    descripcion: "Muñeca interactiva Rainbow Kate con frases, sonidos y accesorios médicos para cuidar cuando tiene escalofríos.",
    especificaciones: "40+ frases y sonidos • Accesorios médicos"
  },
  {
    codigo: "JUG-073",
    nombre: "Cry Babies Violet from the Tutti Frutti Bay",
    categoria: "Bebés y Cuidado",
    precio: 140000,
    imagen: "img/jugueteria/Catalogo_1/073_Cry_Babies_Violet_from_the_Tutti_Frutti_Bay.png",
    descripcion: "Bebé Violet con temática frutal, helado y chupete para jugar a calmarla y cuidarla.",
    especificaciones: "Incluye chupete y accesorio de helado"
  },
  {
    codigo: "JUG-074",
    nombre: "Just Play Sofia the First Royal Sofia Doll by Just Play",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_1/074_Just_Play_Sofia_the_First_Royal_Sofia_Doll_by_Just_Play.png",
    descripcion: "Muñeca de la Princesa Sofía con vestido morado y rosa, tiara y collar para jugar a la realeza.",
    especificaciones: "Sofia the First • Vestido y tiara"
  },
  {
    codigo: "JUG-075",
    nombre: "Cry Babies Disney Nurturing Baby Doll inspired by Minnie Mouse",
    categoria: "Bebés y Cuidado",
    precio: 180000,
    imagen: "img/jugueteria/Catalogo_1/075_Cry_Babies_Disney_Nurturing_Baby_Doll_inspired_by_Minnie_Mouse.png",
    descripcion: "Bebé Cry Babies vestida con orejas y lazo de Minnie Mouse, ideal para juegos tiernos de cuidado.",
    especificaciones: "Estilo Minnie Mouse • Incluye biberón y chupete"
  },
  {
    codigo: "JUG-076",
    nombre: "Cry Babies Fantasy Rosie doll",
    categoria: "Bebés y Cuidado",
    precio: 180000,
    imagen: "img/jugueteria/Catalogo_1/076_Cry_Babies_Fantasy_Rosie_doll.png",
    descripcion: "Muñeca bebé Rosie de la línea Fantasy con diseño encantador y accesorios para el juego diario.",
    especificaciones: "Línea Fantasy • Juego de cuidado"
  },
  {
    codigo: "JUG-077",
    nombre: "Cry Babies BFF Dotty fashion doll",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_1/077_Cry_Babies_BFF_Dotty_fashion_doll.png",
    descripcion: "Muñeca BFF Dotty con estilo urbano y accesorios de moda ocultos para descubrir y combinar.",
    especificaciones: "Cry Babies BFF • Ropa y accesorios"
  },
  {
    codigo: "JUG-078",
    nombre: "Cry Babies BFF Stella fashion doll",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_1/078_Cry_Babies_BFF_Stella_fashion_doll.png",
    descripcion: "Muñeca BFF Stella con look en tonos pastel, gorro y accesorios para crear diferentes combinaciones.",
    especificaciones: "Cry Babies BFF • Ropa y accesorios"
  },
  {
    codigo: "JUG-079",
    nombre: "Cry Babies BFF Talents Lady's Scooter Doll Play Set",
    categoria: "Casas y Playsets",
    precio: 240000,
    imagen: "img/jugueteria/Catalogo_1/079_Cry_Babies_BFF_Talents_Lady_s_Scooter_Doll_Play_Set.png",
    descripcion: "Set de muñeca Lady con scooter rosado, casco y accesorios para salir a pasear en la ciudad.",
    especificaciones: "Muñeca + scooter y casco"
  },
  {
    codigo: "JUG-080",
    nombre: "Cry Babies Newborn My First Bath Zoe",
    categoria: "Bebés y Cuidado",
    precio: 220000,
    imagen: "img/jugueteria/Catalogo_1/080_Cry_Babies_Newborn_My_First_Bath_Zoe.png",
    descripcion: "Bebé Zoe con tina y accesorios de baño para simular la hora del baño con sonidos divertidos.",
    especificaciones: "Incluye tina y accesorios de baño"
  },
  {
    codigo: "JUG-081",
    nombre: "Disney Princess Style Collection My Trendy Puppy & Tote",
    categoria: "Mascotas Interactivas",
    precio: 220000,
    imagen: "img/jugueteria/Catalogo_1/081_Disney_Princess_Style_Collection_My_Trendy_Puppy_Tote.png",
    descripcion: "Perrito de peluche con bolso transportador elegante, plato y accesorios inspirados en las princesas Disney.",
    especificaciones: "Perrito + bolso transportador y accesorios"
  },
  {
    codigo: "JUG-082",
    nombre: "Baby Alive Shampoo Snuggle Sophia Sparkle doll",
    categoria: "Bebés y Cuidado",
    precio: 98000,
    imagen: "img/jugueteria/Catalogo_1/082_Baby_Alive_Shampoo_Snuggle_Sophia_Sparkle_doll.png",
    descripcion: "Muñeca bebé Sophia Sparkle para jugar a peinar, lavar y cuidar con accesorios de belleza infantil.",
    especificaciones: "Baby Alive • Juego de cuidado y estilo"
  },
  {
    codigo: "JUG-083",
    nombre: "Disney Junior Minnie Mouse Terrific Teapot",
    categoria: "Cocinas y Hogar",
    precio: 120000,
    imagen: "img/jugueteria/Catalogo_1/083_Disney_Junior_Minnie_Mouse_Terrific_Teapot.png",
    descripcion: "Tetera musical de Minnie Mouse con sonidos y frases para organizar meriendas y fiestas del té.",
    especificaciones: "Sonidos y frases • Temática Minnie Mouse"
  },
  {
    codigo: "JUG-084",
    nombre: "Baby Alive Crawl 'n Play Katie Kat doll.",
    categoria: "Bebés y Cuidado",
    precio: 280000,
    imagen: "img/jugueteria/Catalogo_1/084_Baby_Alive_Crawl_n_Play_Katie_Kat_doll.png",
    descripcion: "Muñeca bebé Katie Kat diseñada para gatear y acompañar el juego activo de los más pequeños.",
    especificaciones: "Movimiento de gateo • Baby Alive"
  },
  {
    codigo: "JUG-085",
    nombre: "Baby Alive Birthday Bestie LaLa GooGoo doll",
    categoria: "Bebés y Cuidado",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_1/085_Baby_Alive_Birthday_Bestie_LaLa_GooGoo_doll.png",
    descripcion: "Bebé de cumpleaños LaLa GooGoo con pastel, gorro y accesorios para celebrar fiestas imaginarias.",
    especificaciones: "Accesorios de fiesta • Baby Alive"
  },
  {
    codigo: "JUG-086",
    nombre: "Baby Alive Magical Mixer Baby Doll.",
    categoria: "Bebés y Cuidado",
    precio: 210000,
    imagen: "img/jugueteria/Catalogo_1/086_Baby_Alive_Magical_Mixer_Baby_Doll.png",
    descripcion: "Muñeca bebé con licuadora de juguete para preparar batidos divertidos, biberón y accesorios de cuidado.",
    especificaciones: "Incluye licuadora de juguete y biberón"
  },
  {
    codigo: "JUG-087",
    nombre: "Disney Junior Minnie Mouse Brilla y Canta",
    categoria: "Peluches y Bebés",
    precio: 140000,
    imagen: "img/jugueteria/Catalogo_1/087_Disney_Junior_Minnie_Mouse_Brilla_y_Canta.png",
    descripcion: "Peluche interactivo de Minnie Mouse con lazo luminoso que canta y habla para alegrar el juego.",
    especificaciones: "Lazo con luz • Canciones y frases"
  },
  {
    codigo: "JUG-088",
    nombre: "Boy Baby Doll - Gigglescape",
    categoria: "Bebés y Cuidado",
    precio: 120000,
    imagen: "img/jugueteria/Catalogo_1/088_Boy_Baby_Doll_-_Gigglescape.png",
    descripcion: "Muñeco bebé con ropa casual cómoda para jugar a cuidar, vestir y acompañar a los niños.",
    especificaciones: "Gigglescape • Juego de cuidado"
  },
  {
    codigo: "JUG-089",
    nombre: "Perfectly Cute Muñeco Bebé Cabello Rubio",
    categoria: "Bebés y Cuidado",
    precio: 120000,
    imagen: "img/jugueteria/Catalogo_1/089_Perfectly_Cute_Muñeco_Bebé_Cabello_Rubio.png",
    descripcion: "Bebé de 35.5 cm con chupete y conjunto tierno para juegos cotidianos de crianza y cariño.",
    especificaciones: "35.5 cm (14 in) • Incluye chupete"
  },
  {
    codigo: "JUG-090",
    nombre: "Muñeca Girl Baby Doll De Gigglescape",
    categoria: "Bebés y Cuidado",
    precio: 120000,
    imagen: "img/jugueteria/Catalogo_1/090_Muñeca_Girl_Baby_Doll_De_Gigglescape.png",
    descripcion: "Muñeca bebé de Gigglescape con diseño amigable y suave para juegos de imaginación.",
    especificaciones: "Gigglescape • Juego de cuidado"
  },
  {
    codigo: "JUG-091",
    nombre: "Rainbow High Rainbow Shimmers Skyler Bradshaw fashion dol",
    categoria: "Muñecas de Moda",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_1/091_Rainbow_High_Rainbow_Shimmers_Skyler_Bradshaw_fashion_dol.png",
    descripcion: "Muñeca Skyler Bradshaw con brillos, mascota y detalles de slime/purpurina para personalizar el juego.",
    especificaciones: "Rainbow Shimmers • Incluye mascota"
  },
  {
    codigo: "JUG-092",
    nombre: "Rainbow High Winter Wonderland Bella Parker fashion doll",
    categoria: "Muñecas de Moda",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_1/092_Rainbow_High_Winter_Wonderland_Bella_Parker_fashion_doll.png",
    descripcion: "Bella Parker en versión invernal con atuendo brillante y sorpresas temáticas de temporada fría.",
    especificaciones: "Winter Wonderland • Bella Parker"
  },
  {
    codigo: "JUG-093",
    nombre: "Rainbow High Swim Style Violet Fashion Doll",
    categoria: "Muñecas de Moda",
    precio: 120000,
    imagen: "img/jugueteria/Catalogo_1/093_Rainbow_High_Swim_Style_Violet_Fashion_Doll.png",
    descripcion: "Violet Willow con traje de baño morado, gafas, bolso y accesorios para jugar en días soleados.",
    especificaciones: "Swim & Style • Incluye gafas y bolso"
  },
  {
    codigo: "JUG-094",
    nombre: "L.O.L. Surprise! Holiday OMG 2021 Collector NYE Queen Fashion Doll.",
    categoria: "Muñecas de Moda",
    precio: 240000,
    imagen: "img/jugueteria/Catalogo_1/094_L_O_L_Surprise_Holiday_OMG_2021_Collector_NYE_Queen_Fashion_Doll.png",
    descripcion: "Muñeca de colección NYE Queen con abrigo brillante, vestido festivo y base con luz para exhibir.",
    especificaciones: "Edición de colección • Base con luz"
  },
  {
    codigo: "JUG-095",
    nombre: "L.O.L. Surprise! O.M.G. Sports fashion doll, \"Kicks Babe\".",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_1/095_L_O_L_Surprise_O_M_G_Sports_fashion_doll_Kicks_Babe.png",
    descripcion: "Muñeca deportiva Kicks Babe con atuendo de fútbol, sorpresas de moda y accesorios para jugar.",
    especificaciones: "20 sorpresas • Estilo deportivo"
  },
  {
    codigo: "JUG-096",
    nombre: "L.O.L. Surprise! O.M.G. Sweet Nails Candylicious Sprinkles Shop",
    categoria: "Belleza y Accesorios",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_1/096_L_O_L_Surprise_O_M_G_Sweet_Nails_Candylicious_Sprinkles_Shop.png",
    descripcion: "Set temático de uñas con esmaltes, brillos y calcomanías inspiradas en Candylicious.",
    especificaciones: "Esmaltes, brillos y stickers de uñas"
  },
  {
    codigo: "JUG-097",
    nombre: "L.O.L. Surprise! O.M.G. Sunshine Makeover Sunrise Fashion Doll.",
    categoria: "Muñecas de Moda",
    precio: 190000,
    imagen: "img/jugueteria/Catalogo_1/097_L_O_L_Surprise_O_M_G_Sunshine_Makeover_Sunrise_Fashion_Doll.png",
    descripcion: "Muñeca Sunrise con detalles que cambian de color al exponerse a la luz del sol y accesorios coloridos.",
    especificaciones: "Cambio de color con el sol • Moda OMG"
  },
  {
    codigo: "JUG-098",
    nombre: "L.O.L. Surprise! Tweens Fashion Doll Ellie Fly.",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_1/098_L_O_L_Surprise_Tweens_Fashion_Doll_Ellie_Fly.png",
    descripcion: "Muñeca Ellie Fly de tamaño intermedio con ropa moderna, accesorios y sorpresas para estilizar.",
    especificaciones: "15+ sorpresas • Línea Tweens"
  },
  {
    codigo: "JUG-099",
    nombre: "L.O.L. Surprise! O.M.G. Fierce Royal Bee Fashion Doll.",
    categoria: "Muñecas de Moda",
    precio: 240000,
    imagen: "img/jugueteria/Catalogo_1/099_L_O_L_Surprise_O_M_G_Fierce_Royal_Bee_Fashion_Doll.png",
    descripcion: "Muñeca articulada Royal Bee de 29 cm con atuendo dorado y negro, accesorios y estilo de pasarela.",
    especificaciones: "29 cm aprox. • Articulada • Fierce"
  },
  {
    codigo: "JUG-100",
    nombre: "Rainbow High Creative Crystals Amaya Raine",
    categoria: "Muñecas de Moda",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_1/100_Rainbow_High_Creative_Crystals_Amaya_Raine.png",
    descripcion: "Amaya Raine con cabello arcoíris y kit de resina para moldear accesorios de cristal brillantes.",
    especificaciones: "Muñeca de moda + 5 accesorios de cristal"
  },
  {
    codigo: "JUG-101",
    nombre: "Just My Style Personalized Alphabet Beads jewelry making kit",
    categoria: "Belleza y Accesorios",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_1/101_Just_My_Style_Personalized_Alphabet_Beads_jewelry_making_kit.png",
    descripcion: "Kit de manualidades con letras, dijes y cuentas coloridas para armar pulseras y collares personalizados.",
    especificaciones: "1,100 piezas • Pulseras y collares"
  },
  {
    codigo: "JUG-102",
    nombre: "Disney Junior Ariel Groove & Glam Set,",
    categoria: "Belleza y Accesorios",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_1/102_Disney_Junior_Ariel_Groove_Glam_Set.png",
    descripcion: "Set de juego musical y de estilo inspirado en Ariel para cantar, bailar y jugar.",
    especificaciones: "Set musical y de estilo • Ariel"
  },
  {
    codigo: "JUG-103",
    nombre: "CoComelon Deluxe Interactive JJ Doll.",
    categoria: "Bebés y Cuidado",
    precio: 180000,
    imagen: "img/jugueteria/Catalogo_1/103_CoComelon_Deluxe_Interactive_JJ_Doll.png",
    descripcion: "Muñeco interactivo JJ con canciones, sonidos, accesorios de comida y ropa removible para jugar.",
    especificaciones: "Canciones y sonidos • Accesorios incluidos"
  },
  {
    codigo: "JUG-104",
    nombre: "CoComelon Deluxe Boo Boo JJ",
    categoria: "Bebés y Cuidado",
    precio: 180000,
    imagen: "img/jugueteria/Catalogo_1/104_CoComelon_Deluxe_Boo_Boo_JJ.png",
    descripcion: "Muñeco JJ interactivo con luces, sonidos y botiquín con curitas y accesorios para jugar al doctor.",
    especificaciones: "9 piezas • Luces y sonidos"
  },
  {
    codigo: "JUG-105",
    nombre: "VTech Turn & Learn Driver toy.",
    categoria: "Educativos y Bebés",
    precio: 140000,
    imagen: "img/jugueteria/Catalogo_1/105_VTech_Turn_Learn_Driver_toy.png",
    descripcion: "Volante interactivo para bebés y niños pequeños con canciones, sonidos de auto, colores y números.",
    especificaciones: "60+ canciones y sonidos • 6-36 meses"
  },
  {
    codigo: "JUG-106",
    nombre: "Fisher-Price Laugh & Learn Videojuego Portátil Aprende Conmigo",
    categoria: "Educativos y Bebés",
    precio: 120000,
    imagen: "img/jugueteria/Catalogo_1/106_Fisher-Price_Laugh_Learn_Videojuego_Portátil_Aprende_Conmigo.png",
    descripcion: "Consola de juguete tipo videojuego con botones, música, sonidos y frases para el aprendizaje temprano.",
    especificaciones: "9-36 meses • Música y frases"
  },
  {
    codigo: "JUG-107",
    nombre: "Fisher-Price Laugh & Learn Smartphone Deluxe",
    categoria: "Educativos y Bebés",
    precio: 110000,
    imagen: "img/jugueteria/Catalogo_1/107_Fisher-Price_Laugh_Learn_Smartphone_Deluxe.png",
    descripcion: "Smartphone de juguete con botones numéricos, canciones y frases para imitar llamadas y aprender.",
    especificaciones: "75+ canciones y frases • 9-36 meses"
  },
  {
    codigo: "JUG-108",
    nombre: "Fisher-Price Laugh & Learn Smartphone Deluxe",
    categoria: "Educativos y Bebés",
    precio: 110000,
    imagen: "img/jugueteria/Catalogo_1/108_Fisher-Price_Laugh_Learn_Smartphone_Deluxe.png",
    descripcion: "Smartphone de juguete en tono rosa con botones, melodías y frases educativas para pequeños.",
    especificaciones: "75+ canciones y frases • 9-36 meses"
  },
  {
    codigo: "JUG-109",
    nombre: "Fisher-Price Laugh & Learn So Big Sis",
    categoria: "Peluches y Bebés",
    precio: 190000,
    imagen: "img/jugueteria/Catalogo_1/109_Fisher-Price_Laugh_Learn_So_Big_Sis.png",
    descripcion: "Peluche interactivo de gran tamaño con canciones, frases y actividades que fomentan el movimiento.",
    especificaciones: "90+ canciones y frases • 18-36 meses"
  },
  {
    codigo: "JUG-110",
    nombre: "LeapFrog Strum & Count Wooden Guitar",
    categoria: "Educativos y Bebés",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_1/110_LeapFrog_Strum_Count_Wooden_Guitar.png",
    descripcion: "Guitarra musical para rasguear y tocar acordes con melodías, números y diversión musical.",
    especificaciones: "18+ meses • Sonidos y melodías"
  },
  {
    codigo: "JUG-111",
    nombre: "Cool Maker Hollywood Hair Extension Maker",
    categoria: "Belleza y Accesorios",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_1/111_Cool_Maker_Hollywood_Hair_Extension_Maker.png",
    descripcion: " Máquina de peinados para transformar cintas en extensiones de cabello de colores y crear looks.",
    especificaciones: "Kit de extensiones • Juego de estilo"
  },
  {
    codigo: "JUG-112",
    nombre: "Mega Bloks ABC Learning Train",
    categoria: "Construcción y Bloques",
    precio: 180000,
    imagen: "img/jugueteria/Catalogo_1/112_Mega_Bloks_ABC_Learning_Train.png",
    descripcion: "Tren de bloques con letras y vagones apilables para construir, rodar y aprender el abecedario.",
    especificaciones: "50 piezas • 1+ años"
  },
  {
    codigo: "JUG-113",
    nombre: "Play Day Dancing Crab Bubble Machine",
    categoria: "Aire Libre y Agua",
    precio: 98000,
    imagen: "img/jugueteria/Catalogo_1/113_Play_Day_Dancing_Crab_Bubble_Machine.png",
    descripcion: "Máquina de burbujas en forma de cangrejo con movimiento y música para animar patios y fiestas.",
    especificaciones: "Máquina de burbujas • Movimiento y música"
  },
  {
    codigo: "JUG-114",
    nombre: "Fisher-Price Laugh & Learn Puppy's Activity Cube",
    categoria: "Educativos y Bebés",
    precio: 70000,
    imagen: "img/jugueteria/Catalogo_1/114_Fisher-Price_Laugh_Learn_Puppy_s_Activity_Cube.png",
    descripcion: "Cubo de actividades con lados interactivos, botones, canciones y juegos de causa y efecto.",
    especificaciones: "9-36 meses • Juegos y canciones"
  },
  {
    codigo: "JUG-115",
    nombre: "VTech Jiggle & Giggle Fishing Set.",
    categoria: "Educativos y Bebés",
    precio: 198000,
    imagen: "img/jugueteria/Catalogo_1/115_VTech_Jiggle_Giggle_Fishing_Set.png",
    descripcion: "Juego de pesca interactivo con caña, criatura marina y efectos musicales para coordinar y contar.",
    especificaciones: "2-5 años • Pesca interactiva"
  },
  {
    codigo: "JUG-116",
    nombre: "Fisher-Price Soothe & Glow Seahorse musical plush toy",
    categoria: "Peluches y Bebés",
    precio: 110000,
    imagen: "img/jugueteria/Catalogo_1/116_Fisher-Price_Soothe_Glow_Seahorse_musical_plush_toy.png",
    descripcion: "Caballito de mar de peluche con luz suave y melodías tranquilas para acompañar el descanso.",
    especificaciones: "0+ meses • Luz suave y música"
  },
  {
    codigo: "JUG-117",
    nombre: "Inside Out 2 Shaking with Anxiety Feature Plush.",
    categoria: "Peluches y Bebés",
    precio: 100000,
    imagen: "img/jugueteria/Catalogo_1/117_Inside_Out_2_Shaking_with_Anxiety_Feature_Plush.png",
    descripcion: "Peluche oficial de Ansiedad de Intensamente 2 con función de movimiento y expresión característica.",
    especificaciones: "Peluche con movimiento • Intensamente 2"
  },
  {
    codigo: "JUG-118",
    nombre: "Fisher-Price Laugh & Learn Smart Stages Puppy",
    categoria: "Peluches y Bebés",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_1/118_Fisher-Price_Laugh_Learn_Smart_Stages_Puppy.png",
    descripcion: "Perrito interactivo con niveles de aprendizaje, canciones, frases y corazón luminoso.",
    especificaciones: "80+ canciones y frases • 6-36 meses"
  },
  {
    codigo: "JUG-119",
    nombre: "Fisher-Price Giant Rock-a-Stack stacking toy.",
    categoria: "Educativos y Bebés",
    precio: 70000,
    imagen: "img/jugueteria/Catalogo_1/119_Fisher-Price_Giant_Rock-a-Stack_stacking_toy.png",
    descripcion: "Clásico juguete de aros apilables de gran tamaño para practicar tamaños, colores y motricidad.",
    especificaciones: "Aros apilables • Tamaño grande"
  },
  {
    codigo: "JUG-120",
    nombre: "Fisher-Price Laugh & Learn Time to Learn Smartwatch.",
    categoria: "Educativos y Bebés",
    precio: 60000,
    imagen: "img/jugueteria/Catalogo_1/120_Fisher-Price_Laugh_Learn_Time_to_Learn_Smartwatch.png",
    descripcion: "Reloj inteligente de juguete con luces, sonidos y actividades para explorar números y rutinas.",
    especificaciones: "Reloj interactivo • Luces y sonidos"
  },
  {
    codigo: "JUG-121",
    nombre: "CoComelon Veggie Fun Learning Basket",
    categoria: "Educativos y Bebés",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_1/121_CoComelon_Veggie_Fun_Learning_Basket.png",
    descripcion: "Canasta de verduras de juguete con sonidos y elementos para aprender alimentos y colores jugando.",
    especificaciones: "Canasta + verduras y sonidos"
  },
  {
    codigo: "JUG-122",
    nombre: "Play-Doh Kitchen Creations Busy Chef's Restaurant Playset",
    categoria: "Masas y Manualidades",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_1/122_Play-Doh_Kitchen_Creations_Busy_Chef_s_Restaurant_Playset.png",
    descripcion: "Set de restaurante con masa moldeable Play-Doh, moldes y herramientas para preparar platillos creativos.",
    especificaciones: "Incluye masa Play-Doh y moldes de chef"
  },
  {
    codigo: "JUG-123",
    nombre: "Play-Doh Zoom zoom Vacuum and Cleanup Set",
    categoria: "Masas y Manualidades",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_1/123_Play-Doh_Zoom_Zoom_Vacuum_and_Cleanup_Set.png",
    descripcion: "Aspiradora de juguete con masa moldeable para recoger trocitos y jugar a limpiar de forma divertida.",
    especificaciones: "Aspiradora de juguete + masa Play-Doh"
  },
  {
    codigo: "JUG-124",
    nombre: "Fisher-Price Barney's World Story Time Barney & Baby Bop plush toy set.",
    categoria: "Peluches y Bebés",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_1/124_Fisher-Price_Barney_s_World_Story_Time_Barney_Baby_Bop_plush_toy_set.png",
    descripcion: "Set de peluches de Barney y Baby Bop para acompañar historias, abrazos y momentos de juego.",
    especificaciones: "2 peluches • Barney y Baby Bop"
  },
  {
    codigo: "JUG-125",
    nombre: "VTech Bluey's Keytar toy.",
    categoria: "Educativos y Bebés",
    precio: 140000,
    imagen: "img/jugueteria/Catalogo_1/125_VTech_Bluey_s_Keytar_toy.png",
    descripcion: "Teclado tipo keytar de Bluey con melodías, sonidos y botones coloridos para jugar a ser músico.",
    especificaciones: "3-6 años • 20+ sonidos y melodías"
  },
  {
    codigo: "JUG-126",
    nombre: "LeapFrog Scrub & Play Smart Sink educational toy.",
    categoria: "Cocinas y Hogar",
    precio: 260000,
    imagen: "img/jugueteria/Catalogo_1/126_LeapFrog_Scrub_Play_Smart_Sink_educational_toy.png",
    descripcion: "Fregadero interactivo con accesorios de limpieza y lavado para jugar a ordenar y aprender.",
    especificaciones: "Fregadero educativo + accesorios"
  },
  {
    codigo: "JUG-127",
    nombre: "Play-Doh Swirlin' Smoothies Blender Playset",
    categoria: "Masas y Manualidades",
    precio: 50000,
    imagen: "img/jugueteria/Catalogo_1/127_Play-Doh_Swirlin_Smoothies_Blender_Playset.png",
    descripcion: "Licuadora de juguete con masa moldeable para crear batidos coloridos y decorar vasos.",
    especificaciones: "Licuadora + masa Play-Doh y vasos"
  },
  {
    codigo: "JUG-128",
    nombre: "VTech Pop-a-balls Push & Pop Bulldozer toy.",
    categoria: "Educativos y Bebés",
    precio: 210000,
    imagen: "img/jugueteria/Catalogo_1/128_VTech_Pop-a-balls_Push_Pop_Bulldozer_toy.png",
    descripcion: "Bulldozer de empuje con pelotas saltarinas, sonidos y luces para estimular el movimiento.",
    especificaciones: "Bulldozer con pelotas y sonidos"
  },
  {
    codigo: "JUG-129",
    nombre: "Fisher-Price Smart Tablet electronic preschool learning toy.",
    categoria: "Educativos y Bebés",
    precio: 180000,
    imagen: "img/jugueteria/Catalogo_1/129_Fisher-Price_Smart_Tablet_electronic_preschool_learning_toy.png",
    descripcion: "Tableta electrónica preescolar con botones de letras, números y sonidos para explorar jugando.",
    especificaciones: "3-6 años • Letras, números y juegos"
  },
  {
    codigo: "JUG-130",
    nombre: "Vida the Vet, Vet's Bag roleplay toy set.",
    categoria: "Casas y Playsets",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_1/130_Vida_the_Vet_Vet_s_Bag_roleplay_toy_set.png",
    descripcion: "Maletín veterinario con instrumentos y accesorios para revisar y cuidar mascotas de juguete.",
    especificaciones: "Maletín + accesorios veterinarios"
  },
  {
    codigo: "JUG-131",
    nombre: "Fisher-Price Baby's First Blocks shape- sorting toy.",
    categoria: "Educativos y Bebés",
    precio: 70000,
    imagen: "img/jugueteria/Catalogo_1/131_Fisher-Price_Baby_s_First_Blocks_shape-_sorting_toy.png",
    descripcion: "Cubo clasificatorio con bloques de diferentes formas y colores para encajar y guardar fácilmente.",
    especificaciones: "Bloques de formas + cubo con asa"
  },
  {
    codigo: "JUG-132",
    nombre: "Disney ily 4EVER Angel-inspired doll.",
    categoria: "Muñecas de Moda",
    precio: 260000,
    imagen: "img/jugueteria/Catalogo_1/132_Disney_ily_4EVER_Angel-inspired_doll.png",
    descripcion: "Muñeca de moda inspirada en Angel con estilo urbano, accesorios y detalles especiales.",
    especificaciones: "6+ años • Estilo inspirado en Angel"
  },
  {
    codigo: "JUG-133",
    nombre: "Pink Viva 15 Piece Nail Design Set.",
    categoria: "Belleza y Accesorios",
    precio: 90000,
    imagen: "img/jugueteria/Catalogo_1/133_Pink_Viva_15_Piece_Nail_Design_Set.png",
    descripcion: "Set de diseño de uñas con esmaltes, decoraciones y separadores para jugar al salón.",
    especificaciones: "15 piezas • Decoración de uñas"
  },
  {
    codigo: "JUG-134",
    nombre: "Rainbow High \"Rainbow-Tastic\" Nails and Lip Set",
    categoria: "Belleza y Accesorios",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_1/134_Rainbow_High_Rainbow-Tastic_Nails_and_Lip_Set.png",
    descripcion: "Set colorido con brillos labiales, esmaltes y stickers de uñas inspirados en Rainbow High.",
    especificaciones: "37 piezas • Labios y uñas"
  },
  {
    codigo: "JUG-135",
    nombre: "JoJo Siwa Razzle Dazzle Nail Art Decorating Kit.",
    categoria: "Belleza y Accesorios",
    precio: 70000,
    imagen: "img/jugueteria/Catalogo_1/135_JoJo_Siwa_Razzle_Dazzle_Nail_Art_Decorating_Kit.png",
    descripcion: "Kit de decoración de uñas con calcomanías y detalles divertidos para personalizar manicuras.",
    especificaciones: "14 piezas • Estilo JoJo Siwa"
  },
  {
    codigo: "JUG-136",
    nombre: "Cool Maker GO GLAM Nail Stamper set",
    categoria: "Belleza y Accesorios",
    precio: 140000,
    imagen: "img/jugueteria/Catalogo_1/136_Cool_Maker_GO_GLAM_Nail_Stamper_set.png",
    descripcion: "Estampador de uñas para aplicar diseños fácilmente y crear estilos variados en casa.",
    especificaciones: "Estampador + cartuchos y esmalte"
  },
  {
    codigo: "JUG-137",
    nombre: "Townley Girl Hello Kitty 8-pack non- toxic peel-off nail polish set.",
    categoria: "Belleza y Accesorios",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_1/137_Townley_Girl_Hello_Kitty_8-pack_non-_toxic_peel-off_nail_polish_set.png",
    descripcion: "Paquete de 8 esmaltes a base de agua fáciles de retirar y secador de uñas con diseño de Hello Kitty.",
    especificaciones: "8 esmaltes + secador de uñas"
  },
  {
    codigo: "JUG-138",
    nombre: "Hello Kitty Beauty Set",
    categoria: "Belleza y Accesorios",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_1/138_Hello_Kitty_Beauty_Set.png",
    descripcion: "Set de belleza de Hello Kitty con brillos labiales y esmaltes de colores suaves para jugar.",
    especificaciones: "4 brillos labiales + 8 esmaltes"
  },

  // Catalogo_2 (001 - 134)
  {
    codigo: "JUG-139",
    nombre: "Townley Girl Hello Kitty 8-pack non- toxic peel-off nail polish set.",
    categoria: "Belleza y Accesorios",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_2/001_Townley_Girl_Hello_Kitty_8-pack_non-_toxic_peel-off_nail_polish_set.png",
    descripcion: "Paquete de esmaltes pelables a base de agua con diseño de Hello Kitty y secador incluido.",
    especificaciones: "8 esmaltes + secador Hello Kitty"
  },
  {
    codigo: "JUG-140",
    nombre: "Hello Kitty Beauty Set",
    categoria: "Belleza y Accesorios",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_2/002_Hello_Kitty_Beauty_Set.png",
    descripcion: "Cofre de belleza infantil de Hello Kitty con esmaltes y brillos labiales para jugar.",
    especificaciones: "Esmaltes y brillos labiales"
  },
  {
    codigo: "JUG-141",
    nombre: "Townley Girl Hello Kitty 18-piece water- based nail polish set",
    categoria: "Belleza y Accesorios",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_2/003_Townley_Girl_Hello_Kitty_18-piece_water-_based_nail_polish_set.png",
    descripcion: "Amplio surtido de 18 esmaltes a base de agua en tonos variados con temática de Hello Kitty.",
    especificaciones: "18 piezas • Esmaltes retirables"
  },
  {
    codigo: "JUG-142",
    nombre: "Just Play Peppa Pig Cleaning Set.",
    categoria: "Cocinas y Hogar",
    precio: 110000,
    imagen: "img/jugueteria/Catalogo_2/004_Just_Play_Peppa_Pig_Cleaning_Set.png",
    descripcion: "Set de limpieza infantil de Peppa Pig con accesorios para jugar a ordenar y ayudar en casa.",
    especificaciones: "Accesorios de limpieza • Peppa Pig"
  },
  {
    codigo: "JUG-143",
    nombre: "Minnie Mouse-themed vanity playset for children.",
    categoria: "Belleza y Accesorios",
    precio: 290000,
    imagen: "img/jugueteria/Catalogo_2/005_Minnie_Mouse-themed_vanity_playset_for_children.png",
    descripcion: "Tocador infantil inspirado en Minnie Mouse con espejo y accesorios para jugar a arreglarse.",
    especificaciones: "Tocador y accesorios • Minnie Mouse"
  },
  {
    codigo: "JUG-144",
    nombre: "KidKraft Emily Wooden Dollhouse.",
    categoria: "Casas y Playsets",
    precio: 380000,
    imagen: "img/jugueteria/Catalogo_2/006_KidKraft_Emily_Wooden_Dollhouse.png",
    descripcion: "Casa de muñecas de madera con varios pisos y muebles para jugar con muñecas de moda.",
    especificaciones: "Estructura de madera • Muebles incluidos"
  },
  {
    codigo: "JUG-145",
    nombre: "Cry Babies Kristal Gets Sick & Feels Better interactive doll.",
    categoria: "Bebés y Cuidado",
    precio: 300000,
    imagen: "img/jugueteria/Catalogo_2/007_Cry_Babies_Kristal_Gets_Sick_Feels_Better_interactive_doll.png",
    descripcion: "Muñeca interactiva Kristal con reacciones y accesorios médicos para cuidar cuando está enfermita.",
    especificaciones: "Reacciones y sonidos • Accesorios médicos"
  },
  {
    codigo: "JUG-146",
    nombre: "Barbie Care Clinic Playset",
    categoria: "Casas y Playsets",
    precio: 320000,
    imagen: "img/jugueteria/Catalogo_2/008_Barbie_Care_Clinic_Playset.png",
    descripcion: "Clínica móvil de Barbie que se despliega con camilla, estación de revisión y más de 20 accesorios.",
    especificaciones: "20+ accesorios • Ambulancia y clínica"
  },
  {
    codigo: "JUG-147",
    nombre: "Barbie kitchen playset with light and sound.",
    categoria: "Cocinas y Hogar",
    precio: 250000,
    imagen: "img/jugueteria/Catalogo_2/009_Barbie_kitchen_playset_with_light_and_sound.png",
    descripcion: "Cocina de Barbie con efectos de luz y sonido, horno, utensilios y accesorios para cocinar.",
    especificaciones: "Luces y sonidos • Cocina y accesorios"
  },
  {
    codigo: "JUG-148",
    nombre: "KidKraft Blue's Clues & You! Cooking-Up- Clues Wooden Play Kitchen & Handy Dandy Notebook.",
    categoria: "Cocinas y Hogar",
    precio: 560000,
    imagen: "img/jugueteria/Catalogo_2/010_KidKraft_Blue_s_Clues_You_Cooking-Up-_Clues_Wooden_Play_Kitchen_Handy_Dandy_Notebook.png",
    descripcion: "Cocina de madera de Blue's Clues con sartén, horno, detalles coloridos y accesorios de juego.",
    especificaciones: "Cocina de madera • Blue's Clues & You"
  },
  {
    codigo: "JUG-149",
    nombre: "Disney Princess Rapunzel Tower Vanity playset.",
    categoria: "Belleza y Accesorios",
    precio: 480000,
    imagen: "img/jugueteria/Catalogo_2/011_Disney_Princess_Rapunzel_Tower_Vanity_playset.png",
    descripcion: "Tocador inspirado en la torre de Rapunzel con banco, luces, música y accesorios para peinarse.",
    especificaciones: "Incluye banco y accesorios de peinado"
  },
  {
    codigo: "JUG-150",
    nombre: "Barbie Dream Besties Brooklyn fashion doll",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/012_Barbie_Dream_Besties_Brooklyn_fashion_doll.png",
    descripcion: "Muñeca Brooklyn articulada con patines, audífonos y accesorios de estilo para jugar.",
    especificaciones: "Muñeca articulada • Patines y accesorios"
  },
  {
    codigo: "JUG-151",
    nombre: "Barbie Dream Besties \"Malibu\" Roller Skating Fashion Doll.",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/013_Barbie_Dream_Besties_Malibu_Roller_Skating_Fashion_Doll.png",
    descripcion: "Muñeca Malibu articulada con patines y accesorios para recrear tardes de patinaje.",
    especificaciones: "Muñeca articulada • Patines y accesorios"
  },
  {
    codigo: "JUG-152",
    nombre: "Barbie Dream Besties Teresa Doll.",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/014_Barbie_Dream_Besties_Teresa_Doll.png",
    descripcion: "Muñeca Teresa con atuendo moderno y accesorios divertidos para combinar looks.",
    especificaciones: "Barbie Dream Besties • Accesorios incluidos"
  },
  {
    codigo: "JUG-153",
    nombre: "Barbie Dream Besties Renee doll.",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/015_Barbie_Dream_Besties_Renee_doll.png",
    descripcion: "Muñeca Renee con look casual y accesorios para inventar historias cotidianas.",
    especificaciones: "Barbie Dream Besties • Accesorios incluidos"
  },
  {
    codigo: "JUG-154",
    nombre: "Disney Junior Doc McStuffins Get Better Checkup Center playset.",
    categoria: "Casas y Playsets",
    precio: 520000,
    imagen: "img/jugueteria/Catalogo_2/016_Disney_Junior_Doc_McStuffins_Get_Better_Checkup_Center_playset.png",
    descripcion: "Centro de revisiones médicas de Doc McStuffins con estante, instrumentos y espacio para cuidar pacientes.",
    especificaciones: "Centro médico • Accesorios incluidos"
  },
  {
    codigo: "JUG-155",
    nombre: "Barbie Extra Mini Minis Tour Bus Playset.",
    categoria: "Casas y Playsets",
    precio: 130000,
    imagen: "img/jugueteria/Catalogo_2/017_Barbie_Extra_Mini_Minis_Tour_Bus_Playset.png",
    descripcion: "Autobús de gira con mini muñeca y accesorios coloridos para viajar y jugar.",
    especificaciones: "Autobús + mini muñeca y accesorios"
  },
  {
    codigo: "JUG-156",
    nombre: "Barbie Extra Doll #9",
    categoria: "Muñecas de Moda",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/018_Barbie_Extra_Doll_9.png",
    descripcion: "Muñeca Barbie Extra con abrigo vaporoso, mascota y accesorios llamativos llenos de actitud.",
    especificaciones: "Incluye mascota y accesorios de estilo"
  },
  {
    codigo: "JUG-157",
    nombre: "Barbie Extra Doll #18.",
    categoria: "Muñecas de Moda",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/019_Barbie_Extra_Doll_18.png",
    descripcion: "Muñeca con cabello largo en tonos lilas, chaqueta a cuadros, mascota y complementos de moda.",
    especificaciones: "15 piezas de estilo • Incluye mascota"
  },
  {
    codigo: "JUG-158",
    nombre: "Barbie Extra Doll #11",
    categoria: "Muñecas de Moda",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/020_Barbie_Extra_Doll_11.png",
    descripcion: "Muñeca con cabello neón, look llamativo y mascota para armar combinaciones audaces.",
    especificaciones: "Incluye mascota y accesorios"
  },
  {
    codigo: "JUG-159",
    nombre: "Barbie Extra Doll #10.",
    categoria: "Muñecas de Moda",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/021_Barbie_Extra_Doll_10.png",
    descripcion: "Muñeca Barbie Extra con estilo colorido y accesorios variados para jugar a la moda.",
    especificaciones: "Barbie Extra • Accesorios de moda"
  },
  {
    codigo: "JUG-160",
    nombre: "Barbie Closet De Lujo Con Muñeca",
    categoria: "Casas y Playsets",
    precio: 250000,
    imagen: "img/jugueteria/Catalogo_2/022_Barbie_Closet_De_Lujo_Con_Muñeca.png",
    descripcion: "Clóset portátil con ropa, perchas, calzado y accesorios para organizar y cambiar atuendos.",
    especificaciones: "Clóset portátil + ropa y accesorios"
  },
  {
    codigo: "JUG-161",
    nombre: "Barbie Pop Reveal Rise & Surprise Gift Set",
    categoria: "Muñecas Sorpresa",
    precio: 250000,
    imagen: "img/jugueteria/Catalogo_2/023_Barbie_Pop_Reveal_Rise_Surprise_Gift_Set.png",
    descripcion: "Set de regalo sorpresa con accesorios perfumados, detalles revelables y estilo festivo.",
    especificaciones: "Set de regalo • Sorpresas y accesorios"
  },
  {
    codigo: "JUG-162",
    nombre: "Barbie Ultimate Closet playset",
    categoria: "Casas y Playsets",
    precio: 190000,
    imagen: "img/jugueteria/Catalogo_2/024_Barbie_Ultimate_Closet_playset.png",
    descripcion: "Armario de juego con estantes, perchero, prendas, bolsos y zapatos para guardar y combinar.",
    especificaciones: "15+ piezas • Armario con asa"
  },
  {
    codigo: "JUG-163",
    nombre: "Barbie Stroll 'n Play Pups Playset",
    categoria: "Mascotas Interactivas",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/025_Barbie_Stroll_n_Play_Pups_Playset.png",
    descripcion: "Muñeca Barbie con cochecito, perritos y accesorios para pasear a las mascotas.",
    especificaciones: "Muñeca + cochecito y perritos"
  },
  {
    codigo: "JUG-164",
    nombre: "Barbie Skipper Babysitters Inc. Sleepy Baby Playset",
    categoria: "Bebés y Cuidado",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/026_Barbie_Skipper_Babysitters_Inc_Sleepy_Baby_Playset.png",
    descripcion: "Set de niñera con bebé y accesorios para recrear la rutina de siesta y cuidado.",
    especificaciones: "Babysitters Inc. • Accesorios de bebé"
  },
  {
    codigo: "JUG-165",
    nombre: "Barbie Play 'n' Wash Pets Playset.",
    categoria: "Mascotas Interactivas",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/027_Barbie_Play_n_Wash_Pets_Playset.png",
    descripcion: "Set para bañar y cuidar mascotas de juguete con accesorios de aseo y diversión.",
    especificaciones: "Mascotas + estación y accesorios"
  },
  {
    codigo: "JUG-166",
    nombre: "Barbie It Takes Two \"Malibu\" Camping Doll",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/028_Barbie_It_Takes_Two_Malibu_Camping_Doll.png",
    descripcion: "Muñeca Malibu lista para acampar con atuendo cómodo y accesorios inspirados en la aventura al aire libre.",
    especificaciones: "Temática campamento • Accesorios incluidos"
  },
  {
    codigo: "JUG-167",
    nombre: "Barbie Doll & Puppy Slumber Party Playset",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/029_Barbie_Doll_Puppy_Slumber_Party_Playset.png",
    descripcion: "Set de pijamada con muñeca, cachorro y accesorios para jugar a dormir y compartir.",
    especificaciones: "Muñeca + cachorro y accesorios"
  },
  {
    codigo: "JUG-168",
    nombre: "Barbie Fun & Fancy Hair doll",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/030_Barbie_Fun_Fancy_Hair_doll.png",
    descripcion: "Muñeca enfocada en peinados y estilo con accesorios para crear recogidos y trenzas.",
    especificaciones: "Accesorios para peinar • Juego de estilo"
  },
  {
    codigo: "JUG-169",
    nombre: "Barbie Pop Reveal Shakes Series doll",
    categoria: "Muñecas Sorpresa",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/031_Barbie_Pop_Reveal_Shakes_Series_doll.png",
    descripcion: "Muñeca sorpresa con temática de batidos, aromas dulces y accesorios para descubrir.",
    especificaciones: "Shakes Series • Sorpresas y accesorios"
  },
  {
    codigo: "JUG-170",
    nombre: "Barbie Pop Reveal Bubble Tea Series doll.",
    categoria: "Muñecas Sorpresa",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/032_Barbie_Pop_Reveal_Bubble_Tea_Series_doll.png",
    descripcion: "Muñeca inspirada en bubble tea con detalles perfumados y sorpresas para abrir y coleccionar.",
    especificaciones: "Bubble Tea Series • Sorpresas incluidas"
  },
  {
    codigo: "JUG-171",
    nombre: "Barbie Pop Reveal doll from the Fruit Series.",
    categoria: "Muñecas Sorpresa",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/033_Barbie_Pop_Reveal_doll_from_the_Fruit_Series.png",
    descripcion: "Muñeca de la serie de frutas con sorpresas aromáticas y accesorios coloridos.",
    especificaciones: "Fruit Series • Sorpresas incluidas"
  },
  {
    codigo: "JUG-172",
    nombre: "Barbie Pop Reveal Series Fashion Doll",
    categoria: "Muñecas Sorpresa",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/034_Barbie_Pop_Reveal_Series_Fashion_Doll.png",
    descripcion: "Muñeca de moda sorpresa con empaque divertido y accesorios para combinar.",
    especificaciones: "Pop Reveal • Accesorios sorpresa"
  },
  {
    codigo: "JUG-173",
    nombre: "Barbie Cutie Reveal Costume-Themed Series Doll",
    categoria: "Muñecas Sorpresa",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/035_Barbie_Cutie_Reveal_Costume-Themed_Series_Doll.png",
    descripcion: "Muñeca con disfraz de peluche, sorpresas y cambio de color para revelar dos looks.",
    especificaciones: "10 sorpresas • Disfraz y accesorios"
  },
  {
    codigo: "JUG-174",
    nombre: "Barbie Cutie Reveal Color Dream Series Dol",
    categoria: "Muñecas Sorpresa",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/036_Barbie_Cutie_Reveal_Color_Dream_Series_Dol.png",
    descripcion: "Muñeca Cutie Reveal de tonos soñadores con disfraz, mini mascota y accesorios sorpresa.",
    especificaciones: "Color Dream • Disfraz y sorpresas"
  },
  {
    codigo: "JUG-175",
    nombre: "Barbie Cutie Reveal Cozy Cute Tees Lamb Doll",
    categoria: "Muñecas Sorpresa",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/037_Barbie_Cutie_Reveal_Cozy_Cute_Tees_Lamb_Doll.png",
    descripcion: "Muñeca con disfraz de corderito, camiseta casual y sorpresas para descubrir y jugar.",
    especificaciones: "Cozy Cute Tees • Disfraz de corderito"
  },
  {
    codigo: "JUG-176",
    nombre: "Barbie Cutie Reveal Doll",
    categoria: "Muñecas Sorpresa",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/038_Barbie_Cutie_Reveal_Doll.png",
    descripcion: "Muñeca disfrazada con sorpresas ocultas y accesorios para cambiar de estilo.",
    especificaciones: "10 sorpresas • Cutie Reveal"
  },
  {
    codigo: "JUG-177",
    nombre: "Barbie Cutie Reveal Doll.",
    categoria: "Muñecas Sorpresa",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/039_Barbie_Cutie_Reveal_Doll.png",
    descripcion: "Muñeca Cutie Reveal con disfraz suave, complementos y detalles sorpresa.",
    especificaciones: "10 sorpresas • Cutie Reveal"
  },
  {
    codigo: "JUG-178",
    nombre: "Barbie Cutie Reveal Cozy Cute Tees Doll",
    categoria: "Muñecas Sorpresa",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/040_Barbie_Cutie_Reveal_Cozy_Cute_Tees_Doll.png",
    descripcion: "Muñeca con disfraz tierno, prenda cómoda y accesorios sorpresa para jugar.",
    especificaciones: "Cozy Cute Tees • Disfraz y accesorios"
  },
  {
    codigo: "JUG-179",
    nombre: "Barbie Cutie Reveal Care Bears doll",
    categoria: "Muñecas Sorpresa",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/041_Barbie_Cutie_Reveal_Care_Bears_doll.png",
    descripcion: "Muñeca inspirada en los Ositos Cariñositos con disfraz suave y sorpresas temáticas.",
    especificaciones: "Edición Care Bears • Disfraz y sorpresas"
  },
  {
    codigo: "JUG-180",
    nombre: "Barbie Cutie Reveal Care Bears doll",
    categoria: "Muñecas Sorpresa",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/042_Barbie_Cutie_Reveal_Care_Bears_doll.png",
    descripcion: "Muñeca de la colaboración Care Bears con disfraz de peluche y accesorios para descubrir.",
    especificaciones: "Edición Care Bears • Disfraz y sorpresas"
  },
  {
    codigo: "JUG-181",
    nombre: "Barbie Cutie Reveal Care Bears doll",
    categoria: "Muñecas Sorpresa",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/043_Barbie_Cutie_Reveal_Care_Bears_doll.png",
    descripcion: "Muñeca Care Bears con disfraz tierno y accesorios para jugar y coleccionar.",
    especificaciones: "Edición Care Bears • Disfraz y sorpresas"
  },
  {
    codigo: "JUG-182",
    nombre: "Barbie Fashionistas Doll #202.",
    categoria: "Muñecas de Moda",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_2/044_Barbie_Fashionistas_Doll_202.png",
    descripcion: "Muñeca Barbie Fashionistas con estilo actual y accesorios para crear historias.",
    especificaciones: "Barbie Fashionistas • Look casual"
  },
  {
    codigo: "JUG-183",
    nombre: "Barbie Fashionistas Doll #223",
    categoria: "Muñecas de Moda",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_2/045_Barbie_Fashionistas_Doll_223.png",
    descripcion: "Muñeca con atuendo moderno y detalles únicos para jugar a la moda.",
    especificaciones: "Barbie Fashionistas • Estilo moderno"
  },
  {
    codigo: "JUG-184",
    nombre: "Barbie Fashionistas Ken doll #226",
    categoria: "Muñecas de Moda",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_2/046_Barbie_Fashionistas_Ken_doll_226.png",
    descripcion: "Muñeco Ken Fashionistas con conjunto relajado y calzado para completar historias.",
    especificaciones: "Ken Fashionistas • Look urbano"
  },
  {
    codigo: "JUG-185",
    nombre: "Barbie doll of Mia Colucci",
    categoria: "Muñecas de Moda",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_2/047_Barbie_doll_of_Mia_Colucci.png",
    descripcion: "Muñeca inspirada en Mia Colucci con estilo juvenil y detalles característicos.",
    especificaciones: "Edición especial • Estilo juvenil"
  },
  {
    codigo: "JUG-186",
    nombre: "Monster High Clawdeen Wolf Fashion Doll.",
    categoria: "Muñecas de Moda",
    precio: 210000,
    imagen: "img/jugueteria/Catalogo_2/048_Monster_High_Clawdeen_Wolf_Fashion_Doll.png",
    descripcion: "Muñeca Clawdeen Wolf articulada con atuendo atrevido y accesorios de Monster High.",
    especificaciones: "Monster High • Articulada y accesorios"
  },
  {
    codigo: "JUG-187",
    nombre: "Barbie Mysteries: The Great Horse Chase Stable Playset.",
    categoria: "Casas y Playsets",
    precio: 280000,
    imagen: "img/jugueteria/Catalogo_2/049_Barbie_Mysteries_The_Great_Horse_Chase_Stable_Playset.png",
    descripcion: "Establo de juego con espacios, vallas y accesorios para imaginar aventuras ecuestres.",
    especificaciones: "Set de establo y accesorios"
  },
  {
    codigo: "JUG-188",
    nombre: "Barbie and Stacie to the Rescue Puppy Playground Playset.",
    categoria: "Casas y Playsets",
    precio: 260000,
    imagen: "img/jugueteria/Catalogo_2/050_Barbie_and_Stacie_to_the_Rescue_Puppy_Playground_Playset.png",
    descripcion: "Parque de juegos para cachorros con rampas, casita y accesorios para cuidar perritos.",
    especificaciones: "Parque de mascotas + accesorios"
  },
  {
    codigo: "JUG-189",
    nombre: "furReal D.D. My Dancin' Dalmatian",
    categoria: "Mascotas Interactivas",
    precio: 220000,
    imagen: "img/jugueteria/Catalogo_2/051_furReal_D_D_My_Dancin_Dalmatian.png",
    descripcion: "Perrito dálmata interactivo con movimiento, sonidos y música para bailar y jugar.",
    especificaciones: "Mascota interactiva • Sonidos y baile"
  },
  {
    codigo: "JUG-190",
    nombre: "Baby Paws Cocker Spaniel",
    categoria: "Mascotas Interactivas",
    precio: 170000,
    imagen: "img/jugueteria/Catalogo_2/052_Baby_Paws_Cocker_Spaniel.png",
    descripcion: "Cachorro Cocker Spaniel suave con chupete y accesorios de cuidado para jugar a mimarlo.",
    especificaciones: "Cachorro suave + chupete y accesorios"
  },
  {
    codigo: "JUG-191",
    nombre: "furReal Lil' Wilds Lolly the Leopard",
    categoria: "Mascotas Interactivas",
    precio: 220000,
    imagen: "img/jugueteria/Catalogo_2/053_furReal_Lil_Wilds_Lolly_the_Leopard.png",
    descripcion: "Leopardo interactivo con sonidos, reacciones y accesorios para jugar a alimentarlo y cuidarlo.",
    especificaciones: "35+ sonidos y reacciones"
  },
  {
    codigo: "JUG-192",
    nombre: "Lucy Sing & Dance",
    categoria: "Mascotas Interactivas",
    precio: 380000,
    imagen: "img/jugueteria/Catalogo_2/054_Lucy_Sing_Dance.png",
    descripcion: "Mascota interactiva que canta, baila y responde con movimientos y sonidos divertidos.",
    especificaciones: "Canta y baila • Mascota interactiva"
  },
  {
    codigo: "JUG-193",
    nombre: "Little Live Pets My Pet Lamb Snowie.",
    categoria: "Mascotas Interactivas",
    precio: 190000,
    imagen: "img/jugueteria/Catalogo_2/055_Little_Live_Pets_My_Pet_Lamb_Snowie.png",
    descripcion: "Corderito interactivo Snowie con pelaje suave, movimientos y sonidos tiernos al acariciarlo.",
    especificaciones: "Movimientos y sonidos • Corderito interactivo"
  },
  {
    codigo: "JUG-194",
    nombre: "Disney Princess Carriage to Castle Playset",
    categoria: "Casas y Playsets",
    precio: 280000,
    imagen: "img/jugueteria/Catalogo_2/056_Disney_Princess_Carriage_to_Castle_Playset.png",
    descripcion: "Set que combina carruaje y escenario de castillo con detalles de princesas para recrear cuentos.",
    especificaciones: "Carruaje y escenario • Disney Princess"
  },
  {
    codigo: "JUG-195",
    nombre: "Barbie Fairytale Styling Head",
    categoria: "Belleza y Accesorios",
    precio: 280000,
    imagen: "img/jugueteria/Catalogo_2/057_Barbie_Fairytale_Styling_Head.png",
    descripcion: "Cabezal de peinado con cabello largo y accesorios para practicar trenzas, recogidos y estilos.",
    especificaciones: "Cabezal de peinado + accesorios"
  },
  {
    codigo: "JUG-196",
    nombre: "Little People Big ABC Animal Train",
    categoria: "Educativos y Bebés",
    precio: 320000,
    imagen: "img/jugueteria/Catalogo_2/058_Little_People_Big_ABC_Animal_Train.png",
    descripcion: "Tren interactivo con figuras de animales, canciones y letras para los primeros aprendizajes.",
    especificaciones: "Tren interactivo • Letras y animales"
  },
  {
    codigo: "JUG-197",
    nombre: "Muñeca Bratz Going Out Jade",
    categoria: "Muñecas de Moda",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_2/059_Muñeca_Bratz_Going_Out_Jade.png",
    descripcion: "Muñeca Jade de Bratz con atuendo moderno y accesorios listos para salir y jugar.",
    especificaciones: "Bratz • Moda y accesorios"
  },
  {
    codigo: "JUG-198",
    nombre: "set de esmaltes de uñas Townley Girl Disney Minnie Mouse.",
    categoria: "Belleza y Accesorios",
    precio: 90000,
    imagen: "img/jugueteria/Catalogo_2/060_set_de_esmaltes_de_uñas_Townley_Girl_Disney_Minnie_Mouse.png",
    descripcion: "Juego de esmaltes retirables con temática de Minnie Mouse para decorar uñas de forma segura.",
    especificaciones: "18 piezas • Esmaltes pelables"
  },
  {
    codigo: "JUG-199",
    nombre: "set de maquillaje cosmético Townley Girl Disney Minnie Mouse",
    categoria: "Belleza y Accesorios",
    precio: 90000,
    imagen: "img/jugueteria/Catalogo_2/061_set_de_maquillaje_cosmético_Townley_Girl_Disney_Minnie_Mouse.png",
    descripcion: "Set de maquillaje infantil con bálsamos labiales, esmaltes y calcomanías de Minnie Mouse.",
    especificaciones: "35 piezas • Labiales, esmaltes y stickers"
  },
  {
    codigo: "JUG-200",
    nombre: "set de esmaltes de uñas Townley Girl Barbie Movie",
    categoria: "Belleza y Accesorios",
    precio: 90000,
    imagen: "img/jugueteria/Catalogo_2/062_set_de_esmaltes_de_uñas_Townley_Girl_Barbie_Movie.png",
    descripcion: "Colección de esmaltes retirables en tonos vibrantes inspirados en Barbie.",
    especificaciones: "15 esmaltes • Base de agua"
  },
  {
    codigo: "JUG-201",
    nombre: "set de esmaltes de uñas Disney Princess de Townley Girl.",
    categoria: "Belleza y Accesorios",
    precio: 90000,
    imagen: "img/jugueteria/Catalogo_2/063_set_de_esmaltes_de_uñas_Disney_Princess_de_Townley_Girl.png",
    descripcion: "Set de esmaltes a base de agua con colores variados y temática de Princesas Disney.",
    especificaciones: "15 esmaltes • Fáciles de retirar"
  },
  {
    codigo: "JUG-202",
    nombre: "L.O.L. Surprise! Tweens Fancy Gurl.",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/064_L_O_L_Surprise_Tweens_Fancy_Gurl.png",
    descripcion: "Muñeca Fancy Gurl con estilo elegante, sorpresas de moda y accesorios para combinar.",
    especificaciones: "LOL Surprise Tweens • Moda y accesorios"
  },
  {
    codigo: "JUG-203",
    nombre: "L.O.L. Surprise! Tweens Core Doll - Cherry B.B",
    categoria: "Muñecas de Moda",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/065_L_O_L_Surprise_Tweens_Core_Doll_-_Cherry_B_B.png",
    descripcion: "Muñeca Cherry B.B con estilo retro dulce, prendas y accesorios para jugar y coleccionar.",
    especificaciones: "LOL Surprise Tweens • Accesorios incluidos"
  },
  {
    codigo: "JUG-204",
    nombre: "set de maquillaje de juguete \"Angel's Wings\"",
    categoria: "Belleza y Accesorios",
    precio: 110000,
    imagen: "img/jugueteria/Catalogo_2/066_set_de_maquillaje_de_juguete_Angel_s_Wings.png",
    descripcion: "Estuche de maquillaje infantil con colores y accesorios para juegos de simulación y disfraces.",
    especificaciones: "Set de maquillaje infantil"
  },
  {
    codigo: "JUG-205",
    nombre: "Auney Kit de maquillaje",
    categoria: "Belleza y Accesorios",
    precio: 140000,
    imagen: "img/jugueteria/Catalogo_2/067_Auney_Kit_de_maquillaje.png",
    descripcion: "Kit de maquillaje de juguete con accesorios para jugar a maquillar y crear looks divertidos.",
    especificaciones: "Kit de maquillaje • Juego de roles"
  },
  {
    codigo: "JUG-206",
    nombre: "Barbie Dream Boat Playset",
    categoria: "Casas y Playsets",
    precio: 380000,
    imagen: "img/jugueteria/Catalogo_2/068_Barbie_Dream_Boat_Playset.png",
    descripcion: "Yate de juego de gran tamaño con distintas zonas, tobogán y accesorios para paseos marítimos.",
    especificaciones: "110 cm aprox. • Requiere armado adulto"
  },
  {
    codigo: "JUG-207",
    nombre: "Hot Wheels Skate Tony Hawk",
    categoria: "Vehículos y Pistas",
    precio: 120000,
    imagen: "img/jugueteria/Catalogo_2/069_Hot_Wheels_Skate_Tony_Hawk.png",
    descripcion: "Mini patineta de dedo con zapatillas removibles y estilo inspirado en Tony Hawk para trucos.",
    especificaciones: "Fingerboard + zapatillas de skate"
  },
  {
    codigo: "JUG-208",
    nombre: "Play Day Juguete para Cortacésped Push N Bubble",
    categoria: "Aire Libre y Agua",
    precio: 60000,
    imagen: "img/jugueteria/Catalogo_2/070_Play_Day_Juguete_para_Cortacésped_Push_N_Bubble.png",
    descripcion: "Cortacésped de empuje para niños que libera burbujas mientras caminan en el patio o parque.",
    especificaciones: "2+ años • Cortacésped de burbujas"
  },
  {
    codigo: "JUG-209",
    nombre: "Varita de Burbujas de Bluey",
    categoria: "Aire Libre y Agua",
    precio: 50000,
    imagen: "img/jugueteria/Catalogo_2/071_Varita_de_Burbujas_de_Bluey.png",
    descripcion: "Varita lanza burbujas con luces y música de Bluey para jugar al aire libre.",
    especificaciones: "3+ años • Luces, sonidos y burbujas"
  },
  {
    codigo: "JUG-210",
    nombre: "Jurassic World Rebirth Captivz Huevo de Limo Dinosaur Coleccionable",
    categoria: "Figuras y Acción",
    precio: 50000,
    imagen: "img/jugueteria/Catalogo_2/072_Jurassic_World_Rebirth_Captivz_Huevo_de_Limo_Dinosaur_Coleccionable.png",
    descripcion: "Huevo coleccionable con slime y mini figura de dinosaurio de Jurassic World para descubrir.",
    especificaciones: "Huevo con slime + mini dinosaurio"
  },
  {
    codigo: "JUG-211",
    nombre: "Play-Doh Marvel Hulk",
    categoria: "Masas y Manualidades",
    precio: 130000,
    imagen: "img/jugueteria/Catalogo_2/073_Play-Doh_Marvel_Hulk.png",
    descripcion: "Set de juego con figura de Hulk, moldes y masa moldeable para recrear escenas de acción.",
    especificaciones: "4+ años • Figura + masa Play-Doh"
  },
  {
    codigo: "JUG-212",
    nombre: "Nerf Fortnite Dart HR Blaster",
    categoria: "Figuras y Acción",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/074_Nerf_Fortnite_Dart_HR_Blaster.png",
    descripcion: "Lanzador inspirada en Fortnite con diseño colorido y dardos para juegos activos al aire libre.",
    especificaciones: "Lanzador Nerf Fortnite + dardos"
  },
  {
    codigo: "JUG-213",
    nombre: "Hot Wheels Racer Verse Jurassic World Blue's Raptor Rush Track",
    categoria: "Vehículos y Pistas",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/075_Hot_Wheels_Racer_Verso_Jurassic_World_Blue_s_Raptor_Rush_Track.png",
    descripcion: "Pista de carreras con vehículo temático y acción inspirada en Jurassic World.",
    especificaciones: "Pista + vehículo • Hot Wheels Racer Verse"
  },
  {
    codigo: "JUG-214",
    nombre: "Fisher-Price Imaginext DC Super Friends Transforming Bat-Tank.",
    categoria: "Vehículos y Pistas",
    precio: 450000,
    imagen: "img/jugueteria/Catalogo_2/076_Fisher-Price_Imaginext_DC_Super_Friends_Transforming_Bat-Tank.png",
    descripcion: "Vehículo transformable de Batman con funciones de acción y figuras para aventuras de superhéroes.",
    especificaciones: "Vehículo transformable • Imaginext DC"
  },
  {
    codigo: "JUG-215",
    nombre: "Hot Wheels Juego de Pistas de la Ciudad Juego de Ataque de Cobra",
    categoria: "Vehículos y Pistas",
    precio: 230000,
    imagen: "img/jugueteria/Catalogo_2/077_Hot_Wheels_Juego_de_Pistas_de_la_Ciudad_Juego_de_Ataque_de_Cobra.png",
    descripcion: "Pista de Hot Wheels con lanzador y figura de cobra para desafiar la velocidad de los autos.",
    especificaciones: "Pista de acción • Hot Wheels City"
  },
  {
    codigo: "JUG-216",
    nombre: "PAW Patrol PAW Patruller",
    categoria: "Vehículos y Pistas",
    precio: 420000,
    imagen: "img/jugueteria/Catalogo_2/078_PAW_Patrol_PAW_Patruller.png",
    descripcion: "Gran camión patrullero de PAW Patrol con espacio para vehículos y aventuras de rescate.",
    especificaciones: "3+ años • Vehículo de gran tamaño"
  },
  {
    codigo: "JUG-217",
    nombre: "Kid Connection Set de Juego de Camión de Bomberos",
    categoria: "Vehículos y Pistas",
    precio: 120000,
    imagen: "img/jugueteria/Catalogo_2/079_Kid_Connection_Set_de_Juego_de_Camión_de_Bomberos.png",
    descripcion: "Camión de bomberos con accesorios para jugar a misiones de rescate y emergencias.",
    especificaciones: "Camión + accesorios de bomberos"
  },
  {
    codigo: "JUG-218",
    nombre: "Marvel Titan Hero Series Spider-Man",
    categoria: "Figuras y Acción",
    precio: 80000,
    imagen: "img/jugueteria/Catalogo_2/080_Marvel_Titan_Hero_Series_Spider-Man.png",
    descripcion: "Figura de acción de Spider-Man de gran escala para recrear batallas y aventuras de Marvel.",
    especificaciones: "Titan Hero Series • Figura articulada"
  },
  {
    codigo: "JUG-219",
    nombre: "Transformers Legacy United Figura de Acción Deluxe Star Raider",
    categoria: "Figuras y Acción",
    precio: 130000,
    imagen: "img/jugueteria/Catalogo_2/081_Transformers_Legacy_United_Figura_de_Acción_Deluxe_Star_Raider.png",
    descripcion: "Figura transformable de la línea Transformers Legacy United con detalles y accesorios.",
    especificaciones: "Clase Deluxe • Transformable"
  },
  {
    codigo: "JUG-220",
    nombre: "Hot Wheels individual",
    categoria: "Vehículos y Pistas",
    precio: 11000,
    imagen: "img/jugueteria/Catalogo_2/082_Hot_Wheels_individual.png",
    descripcion: "Auto metálico Hot Wheels escala 1:64 ideal para pistas, carreras o colección.",
    especificaciones: "Auto individual • Escala 1:64"
  },
  {
    codigo: "JUG-221",
    nombre: "Jurassic World Rebirth Figura de Acción Tail Thrasher Spinosaurus",
    categoria: "Figuras y Acción",
    precio: 350000,
    imagen: "img/jugueteria/Catalogo_2/083_Jurassic_World_Rebirth_Figura_de_Acción_Tail_Thrasher_Spinosaurus.png",
    descripcion: "Figura de dinosaurio Spinosaurus con movimiento de cola para juegos de acción prehistórica.",
    especificaciones: "Figura articulada • Movimiento de cola"
  },
  {
    codigo: "JUG-222",
    nombre: "Monster Jam Juego de Tanque de Barro",
    categoria: "Vehículos y Pistas",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/084_Monster_Jam_Juego_de_Tanque_de_Barro.png",
    descripcion: "Set de acrobacias Monster Jam con camión y elementos para simular barro y obstáculos.",
    especificaciones: "Camión Monster Jam + set de juego"
  },
  {
    codigo: "JUG-223",
    nombre: "RICHRYCE Paseo en Camión de Bomberos",
    categoria: "Montables y Vehículos",
    precio: 350000,
    imagen: "img/jugueteria/Catalogo_2/085_RICHRYCE_Paseo_en_Camión_de_Bomberos.png",
    descripcion: "Vehículo montable infantil con estilo de camión de bomberos para pasear dentro o fuera de casa.",
    especificaciones: "Montable infantil • Estilo bomberos"
  },
  {
    codigo: "JUG-224",
    nombre: "PAW Patrol Juego de Baloncesto de Plástico",
    categoria: "Aire Libre y Agua",
    precio: 270000,
    imagen: "img/jugueteria/Catalogo_2/086_PAW_Patrol_Juego_de_Baloncesto_de_Plástico.png",
    descripcion: "Aro y balón de baloncesto infantil con diseño de PAW Patrol para jugar y hacer ejercicio.",
    especificaciones: "Aro + balón • Temática PAW Patrol"
  },
  {
    codigo: "JUG-225",
    nombre: "Juego de Herramientas para Niños de 55 Pzas",
    categoria: "Casas y Playsets",
    precio: 140000,
    imagen: "img/jugueteria/Catalogo_2/087_Juego_de_Herramientas_para_Niños_de_55_Pzas.png",
    descripcion: "Set de herramientas de juguete con 55 piezas para jugar a reparar, armar y construir.",
    especificaciones: "55 piezas • Herramientas de juguete"
  },
  {
    codigo: "JUG-226",
    nombre: "Monster Jam Megalodon Mad Hog Chomper",
    categoria: "Vehículos y Pistas",
    precio: 120000,
    imagen: "img/jugueteria/Catalogo_2/088_Monster_Jam_Megalodon_Mad_Hog_Chomper.png",
    descripcion: "Camión monstruo de Monster Jam con detalles temáticos y ruedas grandes para todo terreno.",
    especificaciones: "Monster Jam • Camión de acrobacias"
  },
  {
    codigo: "JUG-227",
    nombre: "Hot Wheels City Toy Car Track Set",
    categoria: "Vehículos y Pistas",
    precio: 380000,
    imagen: "img/jugueteria/Catalogo_2/089_Hot_Wheels_City_Toy_Car_Track_Set.png",
    descripcion: "Circuito de pistas de Hot Wheels City con curvas, lanzadores y acción para autos a escala.",
    especificaciones: "Set de pistas • Hot Wheels City"
  },
  {
    codigo: "JUG-228",
    nombre: "Spin Master Games Barrel of Monkey Dropple",
    categoria: "Juegos de Mesa y Destreza",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/090_Spin_Master_Games_Barrel_of_Monkey_Dropple.png",
    descripcion: "Juego de destreza y equilibrio con monitos y barril para compartir en familia o con amigos.",
    especificaciones: "Juego de destreza • Spin Master"
  },
  {
    codigo: "JUG-229",
    nombre: "TECH DECK Sk8 Crew Transforming Ultra Sk8 Bus",
    categoria: "Vehículos y Pistas",
    precio: 110000,
    imagen: "img/jugueteria/Catalogo_2/091_TECH_DECK_Sk8_Crew_Transforming_Ultra_Sk8_Bus.png",
    descripcion: "Autobús transformable con rampas y mini patinetas para practicar trucos en cualquier lugar.",
    especificaciones: "Autobús transformable + rampas y skate"
  },
  {
    codigo: "JUG-230",
    nombre: "Hot Wheels Monster Trucks - Juego de 2 camiones",
    categoria: "Vehículos y Pistas",
    precio: 95000,
    imagen: "img/jugueteria/Catalogo_2/092_Hot_Wheels_Monster_Trucks_-_Juego_de_2_camiones.png",
    descripcion: "Paquete de dos camiones monstruo de Hot Wheels con ruedas gigantes para choques y carreras.",
    especificaciones: "2 camiones • 3+ años"
  },
  {
    codigo: "JUG-231",
    nombre: "Marvel Spider-Man Crawl 'N Blast Spider",
    categoria: "Figuras y Acción",
    precio: 130000,
    imagen: "img/jugueteria/Catalogo_2/093_Marvel_Spider-Man_Crawl_N_Blast_Spider.png",
    descripcion: "Juguete de acción inspirado en Spider-Man con movimiento y detalles temáticos para jugar.",
    especificaciones: "Marvel Spider-Man • Juguete de acción"
  },
  {
    codigo: "JUG-232",
    nombre: "MrBeast Lab Apex Beast Panther Figura de coleccionista",
    categoria: "Figuras y Acción",
    precio: 180000,
    imagen: "img/jugueteria/Catalogo_2/094_MrBeast_Lab_Apex_Beast_Panther_Figura_de_coleccionista.png",
    descripcion: "Figura articulada de coleccionista con diseño de pantera de MrBeast Lab.",
    especificaciones: "16.5 cm (6.5 in) • 5+ años"
  },
  {
    codigo: "JUG-233",
    nombre: "Hot Wheels City Scorpion Flex Attack playset.",
    categoria: "Vehículos y Pistas",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/095_Hot_Wheels_City_Scorpion_Flex_Attack_playset.png",
    descripcion: "Pista de Hot Wheels con escorpión articulado y lanzador para superar el obstáculo.",
    especificaciones: "Pista + escorpión • Hot Wheels City"
  },
  {
    codigo: "JUG-234",
    nombre: "Hot Wheels City Super Recharge Fuel Station playset.",
    categoria: "Vehículos y Pistas",
    precio: 180000,
    imagen: "img/jugueteria/Catalogo_2/096_Hot_Wheels_City_Super_Recharge_Fuel_Station_playset.png",
    descripcion: "Estación de recarga y servicio de Hot Wheels City con conectores para ampliar otras pistas.",
    especificaciones: "Estación de juego • Hot Wheels City"
  },
  {
    codigo: "JUG-235",
    nombre: "Hot Wheels Monster Trucks Power Smashers Charge & Chase Challenge Track Set.",
    categoria: "Vehículos y Pistas",
    precio: 310000,
    imagen: "img/jugueteria/Catalogo_2/097_Hot_Wheels_Monster_Trucks_Power_Smashers_Charge_Chase_Challenge_Track_Set.png",
    descripcion: "Pista de persecución y choque para camiones monstruo con lanzador y obstáculos.",
    especificaciones: "Pista Monster Trucks • Reto de velocidad"
  },
  {
    codigo: "JUG-236",
    nombre: "Hot Wheels RC Shark Speeder remote- control vehicle.",
    categoria: "Vehículos y Pistas",
    precio: 220000,
    imagen: "img/jugueteria/Catalogo_2/098_Hot_Wheels_RC_Shark_Speeder_remote-_control_vehicle.png",
    descripcion: "Auto a control remoto con diseño de tiburón para correr y maniobrar en diferentes superficies.",
    especificaciones: "Control remoto • Diseño Shark Speeder"
  },
  {
    codigo: "JUG-237",
    nombre: "Patineta para niños",
    categoria: "Montables y Vehículos",
    precio: 210000,
    imagen: "img/jugueteria/Catalogo_2/099_Patineta_para_niños.png",
    descripcion: "Patineta infantil diseñada para aprender a equilibrarse y divertirse al aire libre.",
    especificaciones: "Uso recreativo infantil"
  },
  {
    codigo: "JUG-238",
    nombre: "Tales of the Teenage Mutant Ninja Turtles Mutation Station Mutant Maker Playset.",
    categoria: "Casas y Playsets",
    precio: 130000,
    imagen: "img/jugueteria/Catalogo_2/100_Tales_of_the_Teenage_Mutant_Ninja_Turtles_Mutation_Station_Mutant_Maker_Playset.png",
    descripcion: "Estación de juego inspirada en las Tortugas Ninja para imaginar experimentos y misiones.",
    especificaciones: "Playset temático • Tortugas Ninja"
  },
  {
    codigo: "JUG-239",
    nombre: "Monster Jam Marvel Heroes 5-Pack",
    categoria: "Vehículos y Pistas",
    precio: 200000,
    imagen: "img/jugueteria/Catalogo_2/101_Monster_Jam_Marvel_Heroes_5-Pack.png",
    descripcion: "Paquete de 5 camiones monstruo metálicos inspirados en héroes de Marvel para coleccionar y chocar.",
    especificaciones: "5 camiones • Escala 1:64"
  },
  {
    codigo: "JUG-240",
    nombre: "MrBeast Lab Swarms Mega Lab Pack",
    categoria: "Figuras y Acción",
    precio: 120000,
    imagen: "img/jugueteria/Catalogo_2/102_MrBeast_Lab_Swarms_Mega_Lab_Pack.png",
    descripcion: "Mega paquete de laboratorio con mini figuras coleccionables para descubrir y jugar.",
    especificaciones: "5+ años • Mega paquete coleccionable"
  },
  {
    codigo: "JUG-241",
    nombre: "MrBeast Lab Mutators Iconic Panther Action Figure",
    categoria: "Figuras y Acción",
    precio: 120000,
    imagen: "img/jugueteria/Catalogo_2/103_MrBeast_Lab_Mutators_Iconic_Panther_Action_Figure.png",
    descripcion: "Figura de acción de pantera de MrBeast Lab con detalles articulados para recrear escenas.",
    especificaciones: "5+ años • Figura de acción"
  },
  {
    codigo: "JUG-242",
    nombre: "Intex Oval Whale Fun Pool,",
    categoria: "Aire Libre y Agua",
    precio: 135000,
    imagen: "img/jugueteria/Catalogo_2/104_Intex_Oval_Whale_Fun_Pool.png",
    descripcion: "Piscina inflable ovalada con diseño de ballena para refrescarse y jugar en días calurosos.",
    especificaciones: "1.63 m x 1.07 m x 46 cm • Intex"
  },
  {
    codigo: "JUG-243",
    nombre: "Kid Connection Recycling Truck Play Set.",
    categoria: "Vehículos y Pistas",
    precio: 190000,
    imagen: "img/jugueteria/Catalogo_2/105_Kid_Connection_Recycling_Truck_Play_Set.png",
    descripcion: "Camión recolector y de reciclaje con piezas móviles para jugar a clasificar y mantener limpia la ciudad.",
    especificaciones: "11 piezas • Partes móviles"
  },
  {
    codigo: "JUG-244",
    nombre: "Patineta para niños",
    categoria: "Montables y Vehículos",
    precio: 210000,
    imagen: "img/jugueteria/Catalogo_2/106_Patineta_para_niños.png",
    descripcion: "Patineta infantil con tabla resistente para paseos y juegos recreativos.",
    especificaciones: "Uso recreativo infantil"
  },
  {
    codigo: "JUG-245",
    nombre: "dinosaur-themed toy truck that unfolds into a race track.",
    categoria: "Vehículos y Pistas",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_2/107_dinosaur-themed_toy_truck_that_unfolds_into_a_race_track.png",
    descripcion: "Camión transportador con temática de dinosaurio que se despliega para convertirse en pista de carreras.",
    especificaciones: "Camión transportador + pista desplegable"
  },
  {
    codigo: "JUG-246",
    nombre: "Patinete para niños con luz LED",
    categoria: "Montables y Vehículos",
    precio: 250000,
    imagen: "img/jugueteria/Catalogo_2/108_Patinete_para_niños_con_luz_LED.png",
    descripcion: "Scooter o patinete infantil con ruedas iluminadas por LED para paseos divertidos y visibles.",
    especificaciones: "Ruedas con luz LED • Uso infantil"
  },
  {
    codigo: "JUG-247",
    nombre: "Dynacraft Spider-Man Little Quad",
    categoria: "Montables y Vehículos",
    precio: 450000,
    imagen: "img/jugueteria/Catalogo_2/109_Dynacraft_Spider-Man_Little_Quad.png",
    descripcion: "Cuatrimoto montable para niños con diseño de Spider-Man para pasear con estabilidad.",
    especificaciones: "Montable tipo quad • Spider-Man"
  },
  {
    codigo: "JUG-248",
    nombre: "Hot Wheels Monster Trucks Mega-Wrex Alive RC vehicle.",
    categoria: "Vehículos y Pistas",
    precio: 480000,
    imagen: "img/jugueteria/Catalogo_2/110_Hot_Wheels_Monster_Trucks_Mega-Wrex_Alive_RC_vehicle.png",
    descripcion: "Camión monstruo Mega-Wrex a control remoto con reacciones, sonidos y acción todoterreno.",
    especificaciones: "Control remoto • Mega-Wrex Alive"
  },
  {
    codigo: "JUG-249",
    nombre: "Adventure Force Ultra Exosaur Robotic Walking Dinosaur Toy",
    categoria: "Figuras y Acción",
    precio: 180000,
    imagen: "img/jugueteria/Catalogo_2/111_Adventure_Force_Ultra_Exosaur_Robotic_Walking_Dinosaur_Toy.png",
    descripcion: "Dinosaurio robótico con movimiento de caminata y detalles llamativos para aventuras imaginarias.",
    especificaciones: "Dinosaurio robótico • Camina y reacciona"
  },
  {
    codigo: "JUG-250",
    nombre: "Nerf Elite 2.0 Ace SD-1 dart blaster.",
    categoria: "Figuras y Acción",
    precio: 40000,
    imagen: "img/jugueteria/Catalogo_2/112_Nerf_Elite_2_0_Ace_SD-1_dart_blaster.png",
    descripcion: "Lanzador compacto Nerf Elite 2.0 con dardos de espuma, fácil de cargar y usar en juegos de puntería.",
    especificaciones: "8+ años • Incluye dardos Nerf"
  },
  {
    codigo: "JUG-251",
    nombre: "Figura articulada Sonic",
    categoria: "Figuras y Acción",
    precio: 0,
    imagen: "img/jugueteria/Catalogo_2/113_Figura_articulada_Sonic_Figura_Articulada_Sonic.png",
    descripcion: "Figura articulada de Sonic lista para recrear carreras y aventuras del videojuego.",
    especificaciones: "Figura articulada • Sonic"
  },
  {
    codigo: "JUG-252",
    nombre: "Jurassic World Epic Attack Baryonyx dinosaur toy figure",
    categoria: "Figuras y Acción",
    precio: 180000,
    imagen: "img/jugueteria/Catalogo_2/114_Jurassic_World_Epic_Attack_Baryonyx_dinosaur_toy_figure.png",
    descripcion: "Figura de dinosaurio Baryonyx articulada con función de ataque para recrear escenas de Jurassic World.",
    especificaciones: "Figura articulada • Función de ataque"
  },
  {
    codigo: "JUG-253",
    nombre: "Tonka Steel Classics Farm Tractor toy.",
    categoria: "Vehículos y Pistas",
    precio: 150000,
    imagen: "img/jugueteria/Catalogo_2/115_Tonka_Steel_Classics_Farm_Tractor_toy.png",
    descripcion: "Tractor agrícola de estilo clásico resistente para jugar en tierra, arena o interiores.",
    especificaciones: "Tonka Steel Classics • Tractor agrícola"
  },
  {
    codigo: "JUG-254",
    nombre: "Trulloyoo Remote Control Excavator Bulldozer toy.",
    categoria: "Vehículos y Pistas",
    precio: 180000,
    imagen: "img/jugueteria/Catalogo_2/116_Trulloyoo_Remote_Control_Excavator_Bulldozer_toy.png",
    descripcion: "Excavadora/bulldozer a control remoto para jugar a mover carga y simular obras de construcción.",
    especificaciones: "Control remoto • Vehículo de construcción"
  },
  {
    codigo: "JUG-255",
    nombre: "CAT Little Machines Mega Set",
    categoria: "Vehículos y Pistas",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_2/117_CAT_Little_Machines_Mega_Set.png",
    descripcion: "Mega set de mini máquinas de construcción CAT para armar escenarios de obra y transportar carga.",
    especificaciones: "40+ piezas • Máquinas CAT"
  },
  {
    codigo: "JUG-256",
    nombre: "Disney and Pixar Cars Glow Racers Transforming Mack Playset",
    categoria: "Vehículos y Pistas",
    precio: 220000,
    imagen: "img/jugueteria/Catalogo_2/118_Disney_and_Pixar_Cars_Glow_Racers_Transforming_Mack_Playset.png",
    descripcion: "Camión Mack transformable de Cars con detalles brillantes y espacio para autos de carrera.",
    especificaciones: "Camión transformable • Cars Glow Racers"
  },
  {
    codigo: "JUG-257",
    nombre: "Disney and Pixar Cars Radiator Springs Race & Rescue Fire Fighting Red & Guido playset.",
    categoria: "Vehículos y Pistas",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_2/119_Disney_and_Pixar_Cars_Radiator_Springs_Race_Rescue_Fire_Fighting_Red_Guido_playset.png",
    descripcion: "Set de rescate y bomberos inspirado en Cars con personajes y accesorios para jugar en Radiator Springs.",
    especificaciones: "Set de rescate • Cars"
  },
  {
    codigo: "JUG-258",
    nombre: "Disney and Pixar Cars Mack Mini Racers Hauler toy.",
    categoria: "Vehículos y Pistas",
    precio: 190000,
    imagen: "img/jugueteria/Catalogo_2/120_Disney_and_Pixar_Cars_Mack_Mini_Racers_Hauler_toy.png",
    descripcion: "Camión transportador Mack diseñado para llevar mini autos de carrera y organizar el juego.",
    especificaciones: "4+ años • Transportador de mini autos"
  },
  {
    codigo: "JUG-259",
    nombre: "Jada Toys Disney Mickey Mouse Remote Control Car Roadster",
    categoria: "Vehículos y Pistas",
    precio: 210000,
    imagen: "img/jugueteria/Catalogo_2/121_Jada_Toys_Disney_Mickey_Mouse_Remote_Control_Car_Roadster.png",
    descripcion: "Auto descapotable a control remoto con Mickey Mouse al volante para carreras divertidas.",
    especificaciones: "3+ años • Control remoto 2.4 GHz"
  },
  {
    codigo: "JUG-260",
    nombre: "Kid Connection Construction Vehicles Play Set.",
    categoria: "Vehículos y Pistas",
    precio: 110000,
    imagen: "img/jugueteria/Catalogo_2/122_Kid_Connection_Construction_Vehicles_Play_Set.png",
    descripcion: "Set de vehículos de construcción con accesorios para recrear trabajos en obra.",
    especificaciones: "12 piezas • Vehículos de construcción"
  },
  {
    codigo: "JUG-261",
    nombre: "Batman Adventures, Batman vs The Joke",
    categoria: "Figuras y Acción",
    precio: 0,
    imagen: "img/jugueteria/Catalogo_2/123_Batman_Adventures_Batman_vs_The_Joke.png",
    descripcion: "Set de figuras de Batman Adventures para recrear enfrentamientos clásicos de acción.",
    especificaciones: "Figuras de acción • Batman Adventures"
  },
  {
    codigo: "JUG-262",
    nombre: "Adventure Force Ultra Exosaur Robotic Walking Dinosaur Toy",
    categoria: "Figuras y Acción",
    precio: 180000,
    imagen: "img/jugueteria/Catalogo_2/124_Adventure_Force_Ultra_Exosaur_Robotic_Walking_Dinosaur_Toy.png",
    descripcion: "Dinosaurio robótico caminante con luces y detalles de acción para imaginar aventuras.",
    especificaciones: "Dinosaurio robótico • Movimiento y acción"
  },
  {
    codigo: "JUG-263",
    nombre: "Porta Aviones de juguete Paw Patrol",
    categoria: "Vehículos y Pistas",
    precio: 550000,
    imagen: "img/jugueteria/Catalogo_2/125_Porta_Aviones_de_juguete_Paw_Patrol.png",
    descripcion: "Portaaviones de PAW Patrol con luces, sonidos y vehículo incluido para misiones aéreas de rescate.",
    especificaciones: "Luces y sonidos • Incluye vehículo"
  },
  {
    codigo: "JUG-264",
    nombre: "Disney Junior Mickey 18 Piezas off-road Monster Truck",
    categoria: "Vehículos y Pistas",
    precio: 120000,
    imagen: "img/jugueteria/Catalogo_2/126_Disney_Junior_Mickey_18_Piezas_Off-road_Monster_Truck.png",
    descripcion: "Camión todoterreno de Mickey con piezas y accesorios para armar y jugar en distintos terrenos.",
    especificaciones: "18 piezas • Camión off-road Mickey"
  },
  {
    codigo: "JUG-265",
    nombre: "set de juego Monster Jam Dirt Arena de Spin Master.",
    categoria: "Vehículos y Pistas",
    precio: 210000,
    imagen: "img/jugueteria/Catalogo_2/127_set_de_juego_Monster_Jam_Dirt_Arena_de_Spin_Master.png",
    descripcion: "Arena de acrobacias con camión Monster Jam y arena moldeable para simular tierra y saltos.",
    especificaciones: "Incluye camión y arena moldeable (907 g)"
  },
  {
    codigo: "JUG-266",
    nombre: "Juego De Compras Bluey Hammerbarn",
    categoria: "Casas y Playsets",
    precio: 480000,
    imagen: "img/jugueteria/Catalogo_2/128_Juego_De_Compras_Bluey_Hammerbarn.png",
    descripcion: "Gran set inspirado en Hammerbarn de Bluey con luces, sonidos, ascensor y piezas para jugar a comprar.",
    especificaciones: "Luces y 45+ sonidos • 15 piezas"
  },
  {
    codigo: "JUG-267",
    nombre: "Mesa De Actividades 2 En 1 Vtech Baby",
    categoria: "Educativos y Bebés",
    precio: 280000,
    imagen: "img/jugueteria/Catalogo_2/129_Mesa_De_Actividades_2_En_1_Vtech_Baby.png",
    descripcion: "Mesa interactiva con música, luces, sonidos y zonas de actividad para estimular los sentidos del bebé.",
    especificaciones: "9-36 meses • Música, luces y actividades"
  },
  {
    codigo: "JUG-268",
    nombre: "Silla mecedora para bebé Tiibaby Infant- to-toddler Rocker",
    categoria: "Educativos y Bebés",
    precio: 220000,
    imagen: "img/jugueteria/Catalogo_2/130_Silla_mecedora_para_bebé_Tiibaby_Infant-_to-toddler_Rocker.png",
    descripcion: "Silla mecedora evolutiva para acompañar al bebé desde sus primeros meses hasta etapa infantil.",
    especificaciones: "Hasta 18 kg (40 lb) • Uso evolutivo"
  },
  {
    codigo: "JUG-269",
    nombre: "Rocker Silla Vibradora Mecedora De Bebe Musical Con Juegos",
    categoria: "Educativos y Bebés",
    precio: 220000,
    imagen: "img/jugueteria/Catalogo_2/131_Rocker_Silla_Vibradora_Mecedora_De_Bebe_Musical_Con_Juegos.png",
    descripcion: "Silla mecedora con vibración suave, barra de juegos y melodías para relajar y entretener al bebé.",
    especificaciones: "Vibración suave, música y barra de juegos"
  },
  {
    codigo: "JUG-270",
    nombre: "Hot Wheels Monster Trucks Mega-Wrex.",
    categoria: "Vehículos y Pistas",
    precio: 310000,
    imagen: "img/jugueteria/Catalogo_2/132_Hot_Wheels_Monster_Trucks_Mega-Wrex.png",
    descripcion: "Camión monstruo Mega-Wrex de gran presencia con ruedas robustas para choques y acrobacias.",
    especificaciones: "Hot Wheels Monster Trucks • Mega-Wrex"
  },
  {
    codigo: "JUG-271",
    nombre: "Camión De Transporte Dinosaurio Hauler",
    categoria: "Vehículos y Pistas",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_2/133_Camión_De_Transporte_Dinosaurio_Hauler.png",
    descripcion: "Camión transportador con temática de dinosaurios para llevar figuras o autos en aventuras.",
    especificaciones: "Camión transportador • Temática dinosaurios"
  },
  {
    codigo: "JUG-272",
    nombre: "Spidey And His Amazing Friends Set De Dino Grúa Arácnida",
    categoria: "Vehículos y Pistas",
    precio: 160000,
    imagen: "img/jugueteria/Catalogo_2/134_Spidey_And_His_Amazing_Friends_Set_De_Dino_Grúa_Arácnida.png",
    descripcion: "Vehículo grúa con temática arácnida y dinosaurio inspirada en Spidey y sus amigos.",
    especificaciones: "Spidey and His Amazing Friends"
  }
];

JUGUETERIA_ITEMS.forEach((item, idx) => {
  const idReal = 156 + idx + 1;
  PRODUCTOS.push({
    id: idReal,
    seccion: "jugueteria",
    codigo: item.codigo,
    nombre: item.nombre,
    categoria: item.categoria,
    precio: item.precio,
    disponible: !MODELOS_AGOTADOS.includes(idReal),
    imagen: item.imagen,
    descripcion: item.descripcion,
    especificaciones: item.especificaciones
  });
});
