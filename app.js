document.addEventListener("DOMContentLoaded", () => {
  // Configuración Supabase
  const SUPABASE_URL = "https://vyvchldlijadjivhfvft.supabase.co";
  const SUPABASE_KEY = "sb_publishable_j_KJkzyw041wRUsTPvvf5w_CXjl7O5w";
  const STORE_ROW_ID = "metoo_baby";

  const supabaseClient =
    window.supabase && SUPABASE_URL.startsWith("http")
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
      : null;

  // Referencias Catálogo y Secciones
  const productsGrid = document.getElementById("productsGrid");
  const emptyState = document.getElementById("emptyState");
  const resultsCounter = document.getElementById("resultsCounter");
  const searchInput = document.getElementById("searchInput");
  const categoryFilters = document.getElementById("categoryFilters");
  const availableOnlyToggle = document.getElementById("availableOnlyToggle");
  const sectionTabs = document.querySelectorAll(".section-tab");

  // Referencias Modal Producto
  const modal = document.getElementById("productModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalImage = document.getElementById("modalImage");
  const modalBadge = document.getElementById("modalBadge");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalPrice = document.getElementById("modalPrice");
  const modalDescription = document.getElementById("modalDescription");
  const modalSpecs = document.getElementById("modalSpecs");
  const modalWhatsappBtn = document.getElementById("modalWhatsappBtn");

  // Referencias Modal Admin
  const adminModal = document.getElementById("adminModal");
  const openAdminDesktop = document.getElementById("openAdminDesktop");
  const openAdminMobile = document.getElementById("openAdminMobile");
  const closeAdminBtn = document.getElementById("closeAdminBtn");
  const adminLoginView = document.getElementById("adminLoginView");
  const adminDashboardView = document.getElementById("adminDashboardView");
  const adminPinInput = document.getElementById("adminPinInput");
  const adminPinError = document.getElementById("adminPinError");
  const adminLoginBtn = document.getElementById("adminLoginBtn");
  const adminSearchInput = document.getElementById("adminSearchInput");
  const adminListContainer = document.getElementById("adminListContainer");
  const adminStats = document.getElementById("adminStats");
  const downloadProductsBtn = document.getElementById("downloadProductsBtn");
  const resetPreviewBtn = document.getElementById("resetPreviewBtn");

  const SECCIONES_CONFIG = {
    munecas: [
      "Todos",
      "30 cm • Silicona",
      "33 cm • Funcional",
      "46 cm • Vinilo",
      "56 cm • Vinilo",
      "56 cm • Interactivas"
    ],
    jugueteria: [
      "Todos",
      "Accesorios y Cochecitos",
      "Casas y Playsets",
      "Muñecas de Moda",
      "Muñecas Sorpresa",
      "Bebés y Cuidado",
      "Mascotas Interactivas",
      "Vehículos y Pistas",
      "Montables y Vehículos",
      "Educativos y Bebés",
      "Belleza y Accesorios",
      "Cocinas y Hogar",
      "Figuras y Acción",
      "Peluches y Bebés",
      "Construcción y Bloques",
      "Masas y Manualidades",
      "Aire Libre y Agua",
      "Juegos de Mesa y Destreza"
    ]
  };

  // Estado
  let currentSection = "munecas";
  let currentCategory = "Todos";
  let searchQuery = "";
  let onlyAvailable = false;
  let adminSearchQuery = "";
  let isAdminAuthenticated = false;

  const aplicarAgotadosDesdeIds = (ids) => {
    const setAgotados = new Set(Array.isArray(ids) ? ids.map(Number) : []);
    PRODUCTOS.forEach((p) => {
      p.disponible = !setAgotados.has(Number(p.id));
    });
  };

  // Cargar caché local primero para respuesta instantánea
  try {
    const savedOutOfStock = localStorage.getItem("metoo_agotados_v2");
    if (savedOutOfStock) {
      const ids = JSON.parse(savedOutOfStock);
      if (Array.isArray(ids)) {
        aplicarAgotadosDesdeIds(ids);
      }
    }
  } catch (e) {
    localStorage.removeItem("metoo_agotados_v2");
  }

  const cargarEstadoRemoto = async () => {
    if (!supabaseClient) return;
    try {
      const { data, error } = await supabaseClient
        .from("store_state")
        .select("agotados_ids")
        .eq("id", STORE_ROW_ID)
        .single();

      if (!error && data && Array.isArray(data.agotados_ids)) {
        aplicarAgotadosDesdeIds(data.agotados_ids);
        localStorage.setItem("metoo_agotados_v2", JSON.stringify(data.agotados_ids));
        renderProducts();
        if (isAdminAuthenticated) renderAdminList();
      }
    } catch (err) {
      console.warn("No se pudo sincronizar con Supabase, usando caché local:", err);
    }
  };

  const guardarAgotadosRemoto = async (agotadosIds) => {
    localStorage.setItem("metoo_agotados_v2", JSON.stringify(agotadosIds));
    if (!supabaseClient) return;

    const { error } = await supabaseClient
      .from("store_state")
      .update({
        agotados_ids: agotadosIds,
        updated_at: new Date().toISOString()
      })
      .eq("id", STORE_ROW_ID);

    if (error) {
      console.error("Error guardando en Supabase:", error);
    }
  };

  const PLACEHOLDER_IMG = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#FDE8E9"/>
      <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="bold" fill="#E07A82">Metoo Baby</text>
      <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#9CA3AF">Imagen no disponible</text>
    </svg>
  `)}`;

  const formatCOP = (valor) => {
    if (!valor || valor <= 0) return "Consultar precio";
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }).format(valor);
  };

  const buildWhatsappUrl = (producto) => {
    const precioTexto = formatCOP(producto.precio);
    const mensaje = producto.disponible
      ? `¡Hola ${TIENDA_CONFIG.nombreTienda}! Me interesa este producto:\n\n• *Producto:* ${producto.nombre}\n• *Detalles:* ${producto.especificaciones}\n• *Valor:* ${precioTexto}\n\n¿Me confirman disponibilidad y envío?`
      : `¡Hola ${TIENDA_CONFIG.nombreTienda}! Vi este producto agotado en el catálogo:\n\n• *Producto:* ${producto.nombre}\n\n¿Cuándo vuelve a estar disponible?`;

    return `https://wa.me/${TIENDA_CONFIG.whatsappNumero}?text=${encodeURIComponent(mensaje)}`;
  };

  const renderCategoryButtons = () => {
    const categorias = SECCIONES_CONFIG[currentSection] || ["Todos"];
    const totalEnSeccion = PRODUCTOS.filter((p) => p.seccion === currentSection).length;

    categoryFilters.innerHTML = "";
    categorias.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.category = cat;
      btn.className = `filter-btn whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-bold transition cursor-pointer ${
        currentCategory === cat ? "active" : ""
      }`;
      btn.textContent = cat === "Todos" ? `Todos (${totalEnSeccion})` : cat;

      btn.addEventListener("click", () => {
        categoryFilters.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentCategory = cat;
        renderProducts();
      });

      categoryFilters.appendChild(btn);
    });
  };

  // Renderizar Grilla Principal
  const renderProducts = () => {
    const sectionProducts = PRODUCTOS.filter((item) => item.seccion === currentSection);

    const filtered = sectionProducts.filter((item) => {
      const matchesCategory = currentCategory === "Todos" || item.categoria === currentCategory;
      const matchesSearch =
        !searchQuery ||
        item.nombre.toLowerCase().includes(searchQuery) ||
        item.codigo.toLowerCase().includes(searchQuery) ||
        item.categoria.toLowerCase().includes(searchQuery) ||
        item.descripcion.toLowerCase().includes(searchQuery) ||
        item.especificaciones.toLowerCase().includes(searchQuery);
      const matchesAvailability = !onlyAvailable || item.disponible;

      return matchesCategory && matchesSearch && matchesAvailability;
    });

    const nombreSeccion = currentSection === "munecas" ? "Muñecas" : "Juguetería";
    resultsCounter.textContent = `Sección ${nombreSeccion} • Mostrando ${filtered.length} de ${sectionProducts.length} productos`;
    productsGrid.innerHTML = "";

    if (filtered.length === 0) {
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");

    filtered.forEach((producto) => {
      const card = document.createElement("article");
      card.className = "bg-white rounded-3xl border border-pink-100/80 shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col cursor-pointer group";
      card.addEventListener("click", () => openModal(producto));

      const badgeClass = producto.disponible ? "bg-emerald-100 text-emerald-700" : "bg-gray-200 text-gray-600";
      const badgeText = producto.disponible ? "Disponible" : "Agotado";
      const imgOpacity = producto.disponible ? "" : "opacity-60 grayscale-[35%]";

      const btnClass = producto.disponible
        ? "bg-pastel-mint text-teal-800 group-hover:bg-pastel-mintDark group-hover:text-white"
        : "bg-gray-100 text-gray-500";
      const btnText = producto.disponible ? "Ver y Pedir" : "Consultar llegada";

      card.innerHTML = `
        <div class="relative aspect-square bg-pastel-sky/40 overflow-hidden">
          <img src="${producto.imagen}"
               alt="${producto.nombre}"
               loading="lazy"
               onerror="this.onerror=null; this.src='${PLACEHOLDER_IMG}';"
               class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${imgOpacity}" />
          <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${badgeClass}">
            ${badgeText}
          </span>
        </div>

        <div class="p-3.5 sm:p-4 flex flex-col flex-1 justify-between">
          <div>
            <span class="text-[11px] font-bold text-pink-400 uppercase tracking-wide">${producto.categoria}</span>
            <h3 class="font-display font-bold text-sm sm:text-base text-gray-800 line-clamp-2 mt-0.5 leading-snug">
              ${producto.nombre}
            </h3>
          </div>

          <div class="mt-3 pt-2.5 border-t border-gray-50">
            <p class="font-bold text-base sm:text-lg text-gray-900">${formatCOP(producto.precio)}</p>
            <button type="button" class="mt-2 w-full py-2 px-3 rounded-xl text-xs font-bold transition-colors ${btnClass}">
              ${btnText}
            </button>
          </div>
        </div>
      `;
      productsGrid.appendChild(card);
    });
  };

  // Modal Detalle Producto
  const openModal = (producto) => {
    modalImage.src = producto.imagen;
    modalImage.alt = producto.nombre;
    modalImage.onerror = () => {
      modalImage.onerror = null;
      modalImage.src = PLACEHOLDER_IMG;
    };

    modalCategory.textContent = producto.categoria;
    modalTitle.textContent = producto.nombre;
    modalPrice.textContent = formatCOP(producto.precio);
    modalDescription.textContent = producto.descripcion;
    modalSpecs.textContent = producto.especificaciones;

    if (producto.disponible) {
      modalBadge.textContent = "Disponible";
      modalBadge.className = "absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700";
      modalWhatsappBtn.className = "mt-6 w-full py-3.5 px-5 rounded-2xl font-bold text-white bg-emerald-500 hover:bg-emerald-600 flex items-center justify-center gap-2 shadow-md transition";
      modalWhatsappBtn.textContent = "Pedir por WhatsApp";
    } else {
      modalBadge.textContent = "Agotado";
      modalBadge.className = "absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-gray-200 text-gray-700";
      modalWhatsappBtn.className = "mt-6 w-full py-3.5 px-5 rounded-2xl font-bold text-gray-700 bg-gray-200 hover:bg-gray-300 flex items-center justify-center gap-2 transition";
      modalWhatsappBtn.textContent = "Consultar próxima llegada por WhatsApp";
    }

    modalWhatsappBtn.href = buildWhatsappUrl(producto);
    modal.style.display = "flex";
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    modal.style.display = "none";
    document.body.style.overflow = "";
  };

  // =========================================================
  // LÓGICA DEL PANEL ADMINISTRADOR
  // =========================================================
  const openAdmin = (e) => {
    if (e) e.preventDefault();
    adminModal.style.display = "flex";
    document.body.style.overflow = "hidden";

    if (isAdminAuthenticated) {
      adminLoginView.style.display = "none";
      adminDashboardView.style.display = "flex";
      renderAdminList();
    } else {
      adminLoginView.style.display = "flex";
      adminDashboardView.style.display = "none";
      adminPinInput.value = "";
      adminPinError.classList.add("hidden");
      setTimeout(() => adminPinInput.focus(), 80);
    }
  };

  const closeAdmin = () => {
    adminModal.style.display = "none";
    document.body.style.overflow = "";
  };

  const verifyAdminPin = () => {
    const entered = adminPinInput.value.trim();
    if (entered === String(TIENDA_CONFIG.adminPin)) {
      isAdminAuthenticated = true;
      adminPinError.classList.add("hidden");
      adminLoginView.style.display = "none";
      adminDashboardView.style.display = "flex";
      renderAdminList();
    } else {
      adminPinError.classList.remove("hidden");
    }
  };

  const renderAdminList = () => {
    const disponiblesCount = PRODUCTOS.filter((p) => p.disponible).length;
    const agotadosCount = PRODUCTOS.length - disponiblesCount;
    adminStats.textContent = `Disp: ${disponiblesCount} | Agot: ${agotadosCount}`;

    const filtered = PRODUCTOS.filter(
      (p) =>
        !adminSearchQuery ||
        p.nombre.toLowerCase().includes(adminSearchQuery) ||
        p.codigo.toLowerCase().includes(adminSearchQuery) ||
        p.categoria.toLowerCase().includes(adminSearchQuery) ||
        p.seccion.toLowerCase().includes(adminSearchQuery)
    );

    adminListContainer.innerHTML = "";

    filtered.forEach((producto) => {
      const row = document.createElement("div");
      row.className = "py-2.5 flex items-center justify-between gap-3";
      const etiquetaSeccion = producto.seccion === "munecas" ? "Muñecas" : "Juguetería";

      row.innerHTML = `
        <div class="flex items-center gap-3 min-w-0">
          <img src="${producto.imagen}" onerror="this.onerror=null; this.src='${PLACEHOLDER_IMG}'" class="w-11 h-11 rounded-xl object-cover bg-gray-100 shrink-0" />
          <div class="truncate">
            <p class="font-bold text-sm text-gray-800 truncate">${producto.nombre}</p>
            <p class="text-xs text-gray-500">${formatCOP(producto.precio)} • ${etiquetaSeccion} • ${producto.categoria}</p>
          </div>
        </div>

        <button type="button" data-id="${producto.id}"
          class="toggle-stock-btn shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            producto.disponible
              ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
              : "bg-rose-100 text-rose-700 hover:bg-rose-200"
          }">
          ${producto.disponible ? "✓ Disponible" : "✕ Agotado"}
        </button>
      `;

      adminListContainer.appendChild(row);
    });

    document.querySelectorAll(".toggle-stock-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = Number(e.currentTarget.dataset.id);
        const item = PRODUCTOS.find((p) => p.id === id);
        if (item) {
          item.disponible = !item.disponible;
          const agotadosIds = PRODUCTOS.filter((p) => !p.disponible).map((p) => p.id);
          renderAdminList();
          renderProducts();
          guardarAgotadosRemoto(agotadosIds);
        }
      });
    });
  };

  // Descargar archivo productos.js actualizado con todos los cambios
  const downloadUpdatedFile = () => {
    const agotadosIds = PRODUCTOS.filter((p) => !p.disponible).map((p) => p.id);
    const jugueteriaExport = PRODUCTOS.filter((p) => p.seccion === "jugueteria").map((p) => ({
      codigo: p.codigo,
      nombre: p.nombre,
      categoria: p.categoria,
      precio: p.precio,
      imagen: p.imagen,
      descripcion: p.descripcion,
      especificaciones: p.especificaciones
    }));

    const fileContent = `// =========================================================
// 1. CONFIGURACIÓN GENERAL DE LA TIENDA
// =========================================================
const TIENDA_CONFIG = {
  whatsappNumero: "${TIENDA_CONFIG.whatsappNumero}",
  nombreTienda: "${TIENDA_CONFIG.nombreTienda}",
  adminPin: "${TIENDA_CONFIG.adminPin}"
};

// =========================================================
// 2. LISTA DE IDs AGOTADOS (Actualizada desde Admin)
// =========================================================
const MODELOS_AGOTADOS = ${JSON.stringify(agotadosIds)};

// =========================================================
// 3. CATÁLOGO COMPLETO: SECCIÓN MUÑECAS + SECCIÓN JUGUETERÍA
// =========================================================
const PRODUCTOS = [];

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
    nombre: \`Bebé Reborn Modelo #\${num}\`,
    categoria: categoria,
    precio: precio,
    disponible: !MODELOS_AGOTADOS.includes(i),
    imagen: \`img/\${carpeta}/\${num}_modelo_\${num}.jpg\`,
    descripcion: descripcion,
    especificaciones: especificaciones
  });
}

for (let j = 1; j <= 24; j++) {
  const idReal = 132 + j;
  const refNum = String(j).padStart(2, "0");

  PRODUCTOS.push({
    id: idReal,
    seccion: "munecas",
    codigo: \`REF-\${refNum}\`,
    nombre: \`Muñeca Interactiva Ref. #\${refNum}\`,
    categoria: "56 cm • Interactivas",
    precio: 480000,
    disponible: !MODELOS_AGOTADOS.includes(idReal),
    imagen: \`img/talking_dolls/Referencia_\${refNum}.png\`,
    descripcion: "Muñecas interactivas de vinilo siliconado con cabello y una apariencia encantadora. ¡La diversión va más allá de una muñeca tradicional! Pueden llorar, reír y hablar en español, haciendo que el juego de cuidar a su bebé sea mucho más especial.",
    especificaciones: "56 cm aprox. • Vinilo • Cabello sintético • Llora, ríe y habla en español"
  });
}

const JUGUETERIA_ITEMS = ${JSON.stringify(jugueteriaExport, null, 2)};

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
`;

    const blob = new Blob([fileContent], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "productos.js";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Eventos Generales
  sectionTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      sectionTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      currentSection = tab.dataset.section;
      currentCategory = "Todos";
      renderCategoryButtons();
      renderProducts();
    });
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    renderProducts();
  });

  availableOnlyToggle.addEventListener("change", (e) => {
    onlyAvailable = e.target.checked;
    renderProducts();
  });

  closeModalBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // Eventos Admin
  if (openAdminDesktop) openAdminDesktop.addEventListener("click", openAdmin);
  if (openAdminMobile) openAdminMobile.addEventListener("click", openAdmin);
  closeAdminBtn.addEventListener("click", closeAdmin);
  adminModal.addEventListener("click", (e) => {
    if (e.target === adminModal) closeAdmin();
  });
  adminLoginBtn.addEventListener("click", verifyAdminPin);
  adminPinInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") verifyAdminPin();
  });
  adminSearchInput.addEventListener("input", (e) => {
    adminSearchQuery = e.target.value.toLowerCase().trim();
    renderAdminList();
  });
  downloadProductsBtn.addEventListener("click", downloadUpdatedFile);
  resetPreviewBtn.addEventListener("click", () => {
    localStorage.removeItem("metoo_agotados_v2");
    aplicarAgotadosDesdeIds(MODELOS_AGOTADOS);
    renderAdminList();
    renderProducts();
    guardarAgotadosRemoto(MODELOS_AGOTADOS);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeAdmin();
    }
  });

  renderCategoryButtons();
  renderProducts();
  cargarEstadoRemoto();
});
