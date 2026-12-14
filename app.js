document.addEventListener("DOMContentLoaded", () => {
  // Referencias Catálogo
  const productsGrid = document.getElementById("productsGrid");
  const emptyState = document.getElementById("emptyState");
  const resultsCounter = document.getElementById("resultsCounter");
  const searchInput = document.getElementById("searchInput");
  const categoryButtons = document.querySelectorAll(".filter-btn");
  const availableOnlyToggle = document.getElementById("availableOnlyToggle");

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

  // Estado
  let currentCategory = "Todos";
  let searchQuery = "";
  let onlyAvailable = false;
  let adminSearchQuery = "";
  let isAdminAuthenticated = false;

  // Cargar cambios temporales guardados en el navegador del admin (vista previa inmediata)
  const savedOutOfStock = localStorage.getItem("metoo_agotados_preview");
  if (savedOutOfStock) {
    try {
      const ids = JSON.parse(savedOutOfStock);
      PRODUCTOS.forEach(p => {
        p.disponible = !ids.includes(p.id);
      });
    } catch (e) {}
  }

  const PLACEHOLDER_IMG = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#FDE8E9"/>
      <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="bold" fill="#E07A82">Metoo Baby</text>
      <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#9CA3AF">Foto no encontrada</text>
    </svg>
  `)}`;

  const formatCOP = (valor) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }).format(valor);
  };

  const buildWhatsappUrl = (producto) => {
    const precioTexto = formatCOP(producto.precio);
    const mensaje = producto.disponible
      ? `¡Hola ${TIENDA_CONFIG.nombreTienda}! Me interesa este bebé:\n\n• *Modelo:* ${producto.nombre}\n• *Material:* ${producto.especificaciones}\n• *Valor:* ${precioTexto}\n\n¿Me confirman disponibilidad y envío?`
      : `¡Hola ${TIENDA_CONFIG.nombreTienda}! Vi este modelo agotado en el catálogo:\n\n• *Modelo:* ${producto.nombre}\n\n¿Cuándo vuelve a estar disponible?`;

    return `https://wa.me/${TIENDA_CONFIG.whatsappNumero}?text=${encodeURIComponent(mensaje)}`;
  };

  // Renderizar Grilla Principal
  const renderProducts = () => {
    const filtered = PRODUCTOS.filter((item) => {
      const matchesCategory = currentCategory === "Todos" || item.categoria === currentCategory;
      const matchesSearch =
        item.nombre.toLowerCase().includes(searchQuery) ||
        item.codigo.includes(searchQuery) ||
        item.descripcion.toLowerCase().includes(searchQuery);
      const matchesAvailability = !onlyAvailable || item.disponible;

      return matchesCategory && matchesSearch && matchesAvailability;
    });

    resultsCounter.textContent = `Mostrando ${filtered.length} de ${PRODUCTOS.length} modelos`;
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

    modalCategory.textContent = `Medida: ${producto.categoria}`;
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
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.style.overflow = "";
  };

  // =========================================================
  // LÓGICA DEL PANEL ADMINISTRADOR
  // =========================================================
  const openAdmin = () => {
    adminModal.classList.remove("hidden");
    adminModal.classList.add("flex");
    document.body.style.overflow = "hidden";
    if (isAdminAuthenticated) {
      renderAdminList();
    } else {
      adminPinInput.value = "";
      adminPinError.classList.add("hidden");
      setTimeout(() => adminPinInput.focus(), 100);
    }
  };

  const closeAdmin = () => {
    adminModal.classList.add("hidden");
    adminModal.classList.remove("flex");
    document.body.style.overflow = "";
  };

  const verifyAdminPin = () => {
    if (adminPinInput.value === TIENDA_CONFIG.adminPin) {
      isAdminAuthenticated = true;
      adminLoginView.classList.add("hidden");
      adminDashboardView.classList.remove("hidden");
      adminDashboardView.classList.add("flex");
      renderAdminList();
    } else {
      adminPinError.classList.remove("hidden");
    }
  };

  const renderAdminList = () => {
    const disponiblesCount = PRODUCTOS.filter(p => p.disponible).length;
    const agotadosCount = PRODUCTOS.length - disponiblesCount;
    adminStats.textContent = `Disponibles: ${disponiblesCount} | Agotados: ${agotadosCount}`;

    const filtered = PRODUCTOS.filter(p =>
      p.nombre.toLowerCase().includes(adminSearchQuery) ||
      p.codigo.includes(adminSearchQuery) ||
      p.categoria.toLowerCase().includes(adminSearchQuery)
    );

    adminListContainer.innerHTML = "";

    filtered.forEach(producto => {
      const row = document.createElement("div");
      row.className = "py-2.5 flex items-center justify-between gap-3";

      row.innerHTML = `
        <div class="flex items-center gap-3 min-w-0">
          <img src="${producto.imagen}" onerror="this.src='${PLACEHOLDER_IMG}'" class="w-11 h-11 rounded-xl object-cover bg-gray-100 shrink-0" />
          <div class="truncate">
            <p class="font-bold text-sm text-gray-800 truncate">${producto.nombre}</p>
            <p class="text-xs text-gray-500">${formatCOP(producto.precio)} • ${producto.categoria}</p>
          </div>
        </div>

        <button type="button" data-id="${producto.id}"
          class="toggle-stock-btn shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
            producto.disponible
              ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
              : "bg-rose-100 text-rose-700 hover:bg-rose-200"
          }">
          ${producto.disponible ? "✓ Disponible" : "✕ Agotado"}
        </button>
      `;

      adminListContainer.appendChild(row);
    });

    // Asignar eventos a cada botón de cambio de estado
    document.querySelectorAll(".toggle-stock-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = Number(e.currentTarget.dataset.id);
        const item = PRODUCTOS.find(p => p.id === id);
        if (item) {
          item.disponible = !item.disponible;
          // Guardar vista previa local
          const agotadosIds = PRODUCTOS.filter(p => !p.disponible).map(p => p.id);
          localStorage.setItem("metoo_agotados_preview", JSON.stringify(agotadosIds));
          renderAdminList();
          renderProducts();
        }
      });
    });
  };

  // Descargar archivo productos.js actualizado
  const downloadUpdatedFile = () => {
    const agotadosIds = PRODUCTOS.filter(p => !p.disponible).map(p => p.id);

    const fileContent = `// =========================================================
// 1. CONFIGURACIÓN GENERAL DE LA TIENDA
// =========================================================
const TIENDA_CONFIG = {
  whatsappNumero: "${TIENDA_CONFIG.whatsappNumero}",
  nombreTienda: "${TIENDA_CONFIG.nombreTienda}",
  adminPin: "${TIENDA_CONFIG.adminPin}"
};

// =========================================================
// 2. LISTA DE MODELOS AGOTADOS (Actualizada desde Admin)
// =========================================================
const MODELOS_AGOTADOS = ${JSON.stringify(agotadosIds)};

// =========================================================
// 3. GENERACIÓN AUTOMÁTICA DE LOS 132 MODELOS DEL CATÁLOGO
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
    nombre: \`Bebé Reborn Modelo #\${num} (\${categoria})\`,
    categoria: categoria,
    precio: precio,
    disponible: !MODELOS_AGOTADOS.includes(i),
    imagen: \`img/\${carpeta}/\${num}_modelo_\${num}.jpg\`,
    descripcion: descripcion,
    especificaciones: especificaciones
  });
}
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
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    renderProducts();
  });

  categoryButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      categoryButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentCategory = btn.dataset.category;
      renderProducts();
    });
  });

  availableOnlyToggle.addEventListener("change", (e) => {
    onlyAvailable = e.target.checked;
    renderProducts();
  });

  closeModalBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

  // Eventos Admin
  openAdminDesktop.addEventListener("click", openAdmin);
  openAdminMobile.addEventListener("click", openAdmin);
  closeAdminBtn.addEventListener("click", closeAdmin);
  adminModal.addEventListener("click", (e) => { if (e.target === adminModal) closeAdmin(); });
  adminLoginBtn.addEventListener("click", verifyAdminPin);
  adminPinInput.addEventListener("keydown", (e) => { if (e.key === "Enter") verifyAdminPin(); });
  adminSearchInput.addEventListener("input", (e) => {
    adminSearchQuery = e.target.value.toLowerCase().trim();
    renderAdminList();
  });
  downloadProductsBtn.addEventListener("click", downloadUpdatedFile);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeAdmin();
    }
  });

  renderProducts();
});
