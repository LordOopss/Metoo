document.addEventListener("DOMContentLoaded", () => {
  // Configuración Supabase
  const SUPABASE_URL = "https://vyvchldlijadjivhfvft.supabase.co";
  const SUPABASE_KEY = "sb_publishable_j_KJkzyw041wRUsTPvvf5w_CXjl7O5w";
  const STORE_ROW_ID = "metoo_baby";

  const supabaseClient =
    window.supabase && SUPABASE_URL.startsWith("http")
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: true } })
      : null;

  // Referencias Catálogo y Secciones
  const productsGrid = document.getElementById("productsGrid");
  const emptyState = document.getElementById("emptyState");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const loadMoreContainer = document.getElementById("loadMoreContainer");
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  const resultsCounter = document.getElementById("resultsCounter");
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const categoryFilters = document.getElementById("categoryFilters");
  const availableOnlyToggle = document.getElementById("availableOnlyToggle");
  const sortSelect = document.getElementById("sortSelect");
  const sectionTabs = document.querySelectorAll(".section-tab");
  const toastNotification = document.getElementById("toastNotification");

  // Referencias Modal Producto
  const modal = document.getElementById("productModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalImage = document.getElementById("modalImage");
  const modalBadge = document.getElementById("modalBadge");
  const modalCategory = document.getElementById("modalCategory");
  const modalCode = document.getElementById("modalCode");
  const modalTitle = document.getElementById("modalTitle");
  const modalPrice = document.getElementById("modalPrice");
  const modalDescription = document.getElementById("modalDescription");
  const modalSpecs = document.getElementById("modalSpecs");
  const modalWhatsappBtn = document.getElementById("modalWhatsappBtn");
  const modalAddToCartBtn = document.getElementById("modalAddToCartBtn");
  const modalShareBtn = document.getElementById("modalShareBtn");

  // Referencias Lista de Pedido (Carrito)
  const cartModal = document.getElementById("cartModal");
  const openCartDesktop = document.getElementById("openCartDesktop");
  const openCartMobile = document.getElementById("openCartMobile");
  const openCartFloatingBtn = document.getElementById("openCartFloatingBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartCountDesktop = document.getElementById("cartCountDesktop");
  const cartCountMobile = document.getElementById("cartCountMobile");
  const floatingCartBar = document.getElementById("floatingCartBar");
  const floatingCartSummary = document.getElementById("floatingCartSummary");
  const floatingCartTotal = document.getElementById("floatingCartTotal");
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  const cartFooter = document.getElementById("cartFooter");
  const cartModalTotal = document.getElementById("cartModalTotal");
  const cartConsultNote = document.getElementById("cartConsultNote");
  const clearCartBtn = document.getElementById("clearCartBtn");
  const sendCartWhatsappBtn = document.getElementById("sendCartWhatsappBtn");

  // Referencias Modal Admin
  const adminModal = document.getElementById("adminModal");
  const openAdminDesktop = document.getElementById("openAdminDesktop");
  const openAdminMobile = document.getElementById("openAdminMobile");
  const closeAdminBtn = document.getElementById("closeAdminBtn");
  const adminLoginView = document.getElementById("adminLoginView");
  const adminDashboardView = document.getElementById("adminDashboardView");
  const adminPinInput = document.getElementById("adminPinInput");
  const adminEmail = document.getElementById("adminEmail");
  const adminPinError = document.getElementById("adminPinError");
  const adminLoginBtn = document.getElementById("adminLoginBtn");
  const adminSearchInput = document.getElementById("adminSearchInput");
  const adminListContainer = document.getElementById("adminListContainer");
  const adminStats = document.getElementById("adminStats");
  const downloadProductsBtn = document.getElementById("downloadProductsBtn");
  const resetPreviewBtn = document.getElementById("resetPreviewBtn");

  // Categorías completas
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

  // Estado de la aplicación
  const PAGE_SIZE = 24;
  let visibleLimit = PAGE_SIZE;
  let currentSection = "munecas";
  let currentCategory = "Todos";
  let searchQuery = "";
  let onlyAvailable = false;
  let sortBy = "default";
  let adminSearchQuery = "";
  let isAdminAuthenticated = false;
  let lastFocusedElement = null;
  let currentModalProduct = null;
  let cart = [];

  // Utilidad para sanitizar cadenas antes de inyectar en HTML
  const escapeHTML = (str) =>
    String(str ?? "").replace(/[&<>"']/g, (match) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[match]));

  // Normalizar texto (minúsculas y sin tildes)
  const normalizeText = (str) =>
    String(str ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  let toastTimer = null;
  const showToast = (msg) => {
    toastNotification.textContent = msg;
    toastNotification.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNotification.classList.add("hidden");
    }, 2400);
  };

  // Copiar texto con fallback universal (HTTPS y local/HTTP)
  const copyTextToClipboard = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textArea);
    if (!ok) throw new Error("Copy failed");
    return true;
  };

  // Compartir producto (Web Share API en móviles + fallback portapapeles)
  const shareProduct = async (producto) => {
    if (!producto) return;
    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.set("seccion", producto.seccion);
    shareUrl.searchParams.set("producto", producto.codigo);
    const finalUrl = shareUrl.toString();

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${producto.nombre} | Metoo Baby`,
          text: `Mira este producto en Metoo Baby: ${producto.nombre} (${producto.codigo})`,
          url: finalUrl
        });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    try {
      await copyTextToClipboard(finalUrl);
      showToast("Enlace del producto copiado 📋");
    } catch {
      showToast("No se pudo copiar automáticamente");
    }
  };

  const aplicarAgotadosDesdeIds = (ids) => {
    const setAgotados = new Set(Array.isArray(ids) ? ids.map(Number) : []);
    PRODUCTOS.forEach((p) => {
      p.disponible = !setAgotados.has(Number(p.id));
    });
  };

  const CACHE = "metoo_stock_v3";
  let snapshot = null, request = null, draft = new Set(), baseVersion = null, saving = false;
  let lastAttempt = 0;
  try { snapshot = JSON.parse(localStorage.getItem(CACHE)); } catch {}
  if (!snapshot || !Array.isArray(snapshot.ids) || !Number.isInteger(snapshot.version)) snapshot = null;
  if (snapshot) aplicarAgotadosDesdeIds(snapshot.ids);
  const status = document.getElementById("stockStatus");
  const updateStatus = () => { status.textContent = snapshot && Date.now() - snapshot.at < 900000 ? "Disponibilidad sujeta a confirmación por WhatsApp." : "Disponibilidad pendiente de actualización. Confirma por WhatsApp."; };
  const acceptStock = (data) => {
    snapshot = { ids: data.agotados_ids, version: data.version, at: Date.now() };
    try { localStorage.setItem(CACHE, JSON.stringify(snapshot)); } catch {}
    aplicarAgotadosDesdeIds(snapshot.ids);
    updateStatus(); renderProducts(false); updateCartUI();
  };
  // Cargar lista de pedido guardada
  try {
    const savedCart = localStorage.getItem("metoo_cart_v1");
    if (savedCart) {
      const parsed = JSON.parse(savedCart);
      if (Array.isArray(parsed)) {
        cart = parsed.filter((item) => item && typeof item.id === "number" && item.qty > 0);
      }
    }
  } catch (e) {
    localStorage.removeItem("metoo_cart_v1");
  }

  const saveCart = () => {
    localStorage.setItem("metoo_cart_v1", JSON.stringify(cart));
  };

  const cargarEstadoRemoto = async (force = false) => {
    if (request) return request;
    if (!force && snapshot && Date.now() - snapshot.at < 900000) { updateStatus(); return true; }
    if (!supabaseClient || (!force && Date.now() - lastAttempt < 60000)) return false;
    lastAttempt = Date.now();
    request = (async () => {
      try {
        const {data,error} = await supabaseClient.from("store_state").select("agotados_ids,version").eq("id",STORE_ROW_ID).single();
        if (error || !Array.isArray(data?.agotados_ids)) throw error || new Error("Inventario inválido");
        acceptStock(data); return true;
      } catch { status.textContent = "Inventario no actualizado. Confirma por WhatsApp."; return false; }
    })();
    try { return await request; } finally { request = null; }
  };
  const guardarAgotadosRemoto = async () => {
    if (!isAdminAuthenticated || saving || baseVersion === null) return;
    saving = true; renderAdminList();
    try {
      const {data,error} = await supabaseClient.rpc("metoo_save_stock", {p_ids: [...draft].sort((a,b)=>a-b), p_version: baseVersion});
      if (error || !data) throw error || new Error("Conflicto");
      acceptStock(data); baseVersion = data.version; draft = new Set(data.agotados_ids.map(Number));
      showToast("Inventario guardado correctamente");
    } catch { showToast("No se guardó. Si hay conflicto, descarta y recarga el inventario."); }
    finally { saving = false; renderAdminList(); }
  };

  const optimizedImage = (path, detail = false) => path.startsWith("img/")
    ? path.replace(/^img\//, detail ? "img-detail/" : "img-webp/") + ".webp"
    : path;
  const PLACEHOLDER_IMG = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#FDE8E9"/>
      <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="bold" fill="#E07A82">Metoo Baby</text>
      <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#6B7280">Imagen no disponible</text>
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
      ? `¡Hola ${TIENDA_CONFIG.nombreTienda}! Me interesa este producto:\n\n- *Producto:* ${producto.nombre} (${producto.codigo})\n- *Detalles:* ${producto.especificaciones}\n- *Valor:* ${precioTexto}\n\n¿Me confirman disponibilidad y envío?`
      : `¡Hola ${TIENDA_CONFIG.nombreTienda}! Vi este producto agotado en el catálogo:\n\n- *Producto:* ${producto.nombre} (${producto.codigo})\n\n¿Cuándo vuelve a estar disponible?`;

    return `https://wa.me/${TIENDA_CONFIG.whatsappNumero}?text=${encodeURIComponent(mensaje)}`;
  };

  const buildCartWhatsappUrl = () => {
    if (cart.length === 0) return "#";

    let total = 0;
    let hasConsult = false;
    const lines = cart
      .map((entry, idx) => {
        const prod = PRODUCTOS.find((p) => Number(p.id) === Number(entry.id));
        if (!prod) return "";
        const subtotal = prod.precio > 0 ? prod.precio * entry.qty : 0;
        if (prod.precio > 0) {
          total += subtotal;
        } else {
          hasConsult = true;
        }
        const priceLabel = prod.precio > 0 ? formatCOP(subtotal) : "Consultar precio";
        const statusNote = prod.disponible ? "" : " [Agotado - consultar llegada]";
        return `${idx + 1}. *${prod.nombre}* (${prod.codigo}) x${entry.qty} — ${priceLabel}${statusNote}`;
      })
      .filter(Boolean);

    const totalText = hasConsult
      ? `${formatCOP(total)} (+ productos por cotizar)`
      : formatCOP(total);

    const mensaje = `¡Hola ${TIENDA_CONFIG.nombreTienda}! Quiero cotizar y pedir los siguientes productos:\n\n${lines.join("\n")}\n\n- *Total estimado:* ${totalText}\n\n¿Me confirman disponibilidad y costo de envío?`;

    return `https://wa.me/${TIENDA_CONFIG.whatsappNumero}?text=${encodeURIComponent(mensaje)}`;
  };

  // =========================================================
  // GESTIÓN DE LISTA DE PEDIDO (CARRITO)
  // =========================================================
  const addToCart = (productId) => {
    const numericId = Number(productId);
    const existing = cart.find((item) => Number(item.id) === numericId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: numericId, qty: 1 });
    }
    saveCart();
    updateCartUI();
    showToast("Agregado a tu lista de pedido ✓");
  };

  const updateCartQty = (productId, delta) => {
    const numericId = Number(productId);
    const idx = cart.findIndex((item) => Number(item.id) === numericId);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
      cart.splice(idx, 1);
    }
    saveCart();
    updateCartUI();
    renderCartModal();
  };

  const updateCartUI = () => {
    const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);
    let totalAmount = 0;
    cart.forEach((entry) => {
      const prod = PRODUCTOS.find((p) => Number(p.id) === Number(entry.id));
      if (prod && prod.precio > 0) {
        totalAmount += prod.precio * entry.qty;
      }
    });

    cartCountDesktop.textContent = String(totalQty);
    cartCountMobile.textContent = String(totalQty);

    if (totalQty > 0) {
      floatingCartBar.classList.remove("hidden");
      floatingCartSummary.textContent =
        totalQty === 1 ? "1 producto en tu lista" : `${totalQty} productos en tu lista`;
      floatingCartTotal.textContent = `Total estimado: ${formatCOP(totalAmount)}`;
    } else {
      floatingCartBar.classList.add("hidden");
    }
  };

  const renderCartModal = () => {
    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {
      cartFooter.classList.add("hidden");
      cartItemsContainer.innerHTML = `
        <div class="py-12 text-center">
          <p class="font-display font-bold text-base text-gray-600">Tu lista de pedido está vacía</p>
          <p class="text-xs text-gray-500 mt-1">Toca el botón "+" en cualquier tarjeta o dentro del producto para agregarlo aquí.</p>
        </div>
      `;
      return;
    }

    cartFooter.classList.remove("hidden");
    let totalAmount = 0;
    let hasConsult = false;

    const fragment = document.createDocumentFragment();
    cart.forEach((entry) => {
      const prod = PRODUCTOS.find((p) => Number(p.id) === Number(entry.id));
      if (!prod) return;

      if (prod.precio > 0) {
        totalAmount += prod.precio * entry.qty;
      } else {
        hasConsult = true;
      }

      const row = document.createElement("div");
      row.className = "py-3 flex items-center justify-between gap-3";

      const safeName = escapeHTML(prod.nombre);
      const safeImg = escapeHTML(optimizedImage(prod.imagen));
      const unitPrice = prod.precio > 0 ? formatCOP(prod.precio * entry.qty) : "Consultar";

      row.innerHTML = `
        <div class="flex items-center gap-3 min-w-0">
          <img src="${safeImg}" alt="${safeName}" onerror="this.onerror=null; this.src='${PLACEHOLDER_IMG}'" class="w-12 h-12 rounded-xl object-contain bg-gray-100 shrink-0" />
          <div class="min-w-0">
            <p class="font-bold text-sm text-gray-800 truncate">${safeName}</p>
            <p class="text-xs font-semibold text-emerald-700">${unitPrice}</p>
            ${!prod.disponible ? '<span class="inline-block mt-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-200 text-gray-700">Agotado</span>' : ""}
          </div>
        </div>

        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" data-action="dec" aria-label="Disminuir cantidad" class="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-sm flex items-center justify-center cursor-pointer">-</button>
          <span class="w-6 text-center text-xs font-bold text-gray-800">${entry.qty}</span>
          <button type="button" data-action="inc" aria-label="Aumentar cantidad" class="w-7 h-7 rounded-full bg-pastel-pink hover:bg-pastel-pinkDark hover:text-white text-pink-800 font-bold text-sm flex items-center justify-center cursor-pointer">+</button>
        </div>
      `;

      row.querySelector('[data-action="dec"]').addEventListener("click", () => updateCartQty(prod.id, -1));
      row.querySelector('[data-action="inc"]').addEventListener("click", () => updateCartQty(prod.id, 1));
      fragment.appendChild(row);
    });

    cartItemsContainer.appendChild(fragment);
    cartModalTotal.textContent = totalAmount > 0 ? formatCOP(totalAmount) : "Por cotizar";
    cartConsultNote.classList.toggle("hidden", !hasConsult);
    sendCartWhatsappBtn.href = buildCartWhatsappUrl();
  };

  const openCartModal = () => {
    lastFocusedElement = document.activeElement;
    renderCartModal();
    cartModal.style.display = "flex";
    document.body.style.overflow = "hidden";
    closeCartBtn.focus();
  };

  const closeCartModal = () => {
    if (cartModal.style.display === "none") return;
    cartModal.style.display = "none";
    document.body.style.overflow = "";
    if (lastFocusedElement) lastFocusedElement.focus();
  };

  // =========================================================
  // SINCRONIZACIÓN DE URL Y DEEP LINKING DE PRODUCTO
  // =========================================================
  const syncUrlParams = (productCode = null) => {
    const url = new URL(window.location.href);
    url.searchParams.set("seccion", currentSection);
    if (currentCategory !== "Todos") {
      url.searchParams.set("categoria", currentCategory);
    } else {
      url.searchParams.delete("categoria");
    }

    if (productCode) {
      url.searchParams.set("producto", productCode);
    } else {
      url.searchParams.delete("producto");
    }

    window.history.replaceState({}, "", url);
  };

  const loadStateFromUrl = () => {
    const params = new URLSearchParams(window.location.search);
    const secParam = params.get("seccion");
    const catParam = params.get("categoria");
    const prodParam = params.get("producto");

    if (secParam && SECCIONES_CONFIG[secParam]) {
      currentSection = secParam;
    }

    if (prodParam) {
      const targetProd = PRODUCTOS.find(
        (p) => p.codigo.toLowerCase() === prodParam.toLowerCase() || String(p.id) === prodParam
      );
      if (targetProd) {
        currentSection = targetProd.seccion;
        setTimeout(() => openModal(targetProd, false), 50);
      }
    }

    sectionTabs.forEach((t) => {
      const isActive = t.dataset.section === currentSection;
      t.classList.toggle("active", isActive);
      t.setAttribute("aria-selected", String(isActive));
    });

    if (catParam && SECCIONES_CONFIG[currentSection]?.includes(catParam)) {
      currentCategory = catParam;
    }
  };

  // Navegación horizontal de subcategorías.
  const categoryPrev = document.getElementById("categoryPrev");
  const categoryNext = document.getElementById("categoryNext");
  const updateCategoryArrows = () => {
    const max = categoryFilters.scrollWidth - categoryFilters.clientWidth;
    categoryPrev.disabled = categoryFilters.scrollLeft <= 1;
    categoryNext.disabled = categoryFilters.scrollLeft >= max - 1;
  };
  const moveCategories = (direction) => categoryFilters.scrollBy({
    left: direction * Math.max(120, categoryFilters.clientWidth * 0.8), behavior: "smooth"
  });
  categoryPrev.addEventListener("click", () => moveCategories(-1));
  categoryNext.addEventListener("click", () => moveCategories(1));
  categoryFilters.addEventListener("scroll", updateCategoryArrows, { passive: true });
  new ResizeObserver(updateCategoryArrows).observe(categoryFilters);
  let drag = null;
  let suppressCategoryClick = false;
  categoryFilters.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    suppressCategoryClick = false;
    drag = { id: e.pointerId, x: e.clientX, left: categoryFilters.scrollLeft, moved: false };
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const delta = e.clientX - drag.x;
    if (!drag.moved && Math.abs(delta) < 6) return;
    drag.moved = true;
    categoryFilters.classList.add("dragging");
    categoryFilters.scrollLeft = drag.left - delta;
    e.preventDefault();
  }, { passive: false });
  const endCategoryDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    suppressCategoryClick = drag.moved;
    drag = null;
    categoryFilters.classList.remove("dragging");
  };
  window.addEventListener("pointerup", endCategoryDrag);
  window.addEventListener("pointercancel", endCategoryDrag);
  window.addEventListener("blur", () => { drag = null; categoryFilters.classList.remove("dragging"); });
  categoryFilters.addEventListener("click", (e) => {
    if (suppressCategoryClick && e.detail !== 0) {
      e.preventDefault(); e.stopImmediatePropagation(); suppressCategoryClick = false;
    }
  }, true);

  const renderCategoryButtons = () => {
    const categorias = SECCIONES_CONFIG[currentSection] || ["Todos"];
    const totalEnSeccion = PRODUCTOS.filter((p) => p.seccion === currentSection).length;

    categoryFilters.innerHTML = "";
    categorias.forEach((cat) => {
      const isSelected = currentCategory === cat;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.category = cat;
      btn.setAttribute("aria-pressed", String(isSelected));
      btn.className = `filter-btn whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-bold transition cursor-pointer ${
        isSelected ? "active" : ""
      }`;
      btn.textContent = cat === "Todos" ? `Todos (${totalEnSeccion})` : cat;

      btn.addEventListener("click", () => {
        categoryFilters.querySelectorAll(".filter-btn").forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");
        currentCategory = cat;
        syncUrlParams();
        renderProducts(true);
      });

      categoryFilters.appendChild(btn);
    });
    categoryFilters.scrollLeft = 0;
    requestAnimationFrame(updateCategoryArrows);
  };

  const sortProducts = (list) => {
    if (sortBy === "default") return list;
    const copy = [...list];

    if (sortBy === "price-asc") {
      return copy.sort((a, b) => {
        const priceA = a.precio > 0 ? a.precio : Number.MAX_SAFE_INTEGER;
        const priceB = b.precio > 0 ? b.precio : Number.MAX_SAFE_INTEGER;
        return priceA - priceB;
      });
    }

    if (sortBy === "price-desc") {
      return copy.sort((a, b) => b.precio - a.precio);
    }

    if (sortBy === "name-asc") {
      return copy.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    }

    return copy;
  };

  const createProductCard = (producto) => {
    const card = document.createElement("article");
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Ver detalles de ${producto.nombre}`);
    card.className =
      "bg-white rounded-3xl border border-pink-100/80 shadow-xs hover:shadow-md focus:outline-none focus:ring-2 focus:ring-pastel-pinkDark transition-all duration-200 overflow-hidden flex flex-col cursor-pointer group";

    card.addEventListener("click", () => openModal(producto));
    card.addEventListener("keydown", (e) => {
      if (e.target !== card) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(producto);
      }
    });

    const badgeClass = producto.disponible
      ? "bg-emerald-100 text-emerald-800"
      : "bg-gray-200 text-gray-700";
    const badgeText = producto.disponible ? "Disponible" : "Agotado";
    const imgOpacity = producto.disponible ? "" : "opacity-60 grayscale-[35%]";

    const actionClass = producto.disponible
      ? "bg-pastel-mint text-teal-900 group-hover:bg-pastel-mintDark group-hover:text-white"
      : "bg-gray-100 text-gray-600";
    const actionText = producto.disponible ? "Ver y Pedir" : "Consultar llegada";

    const safeName = escapeHTML(producto.nombre);
    const safeCategory = escapeHTML(producto.categoria);
    const safeImg = escapeHTML(optimizedImage(producto.imagen));

    card.innerHTML = `
      <div class="relative aspect-square bg-pastel-sky/40 overflow-hidden">
        <img src="${safeImg}"
             alt="${safeName}"
             loading="lazy"
             decoding="async"
             onerror="this.onerror=null; this.src='${PLACEHOLDER_IMG}';"
             class="w-full h-full object-contain ${imgOpacity}" />
        <span class="absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${badgeClass}">
          ${badgeText}
        </span>
        <button type="button" class="card-share-btn absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/95 hover:bg-pastel-pink text-gray-700 hover:text-pink-700 text-xs shadow-sm flex items-center justify-center transition cursor-pointer"
                title="Compartir producto" aria-label="Compartir ${safeName}">
          🔗
        </button>
        <button type="button" class="quick-add-btn absolute bottom-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/95 hover:bg-pastel-pinkDark text-pink-700 hover:text-white font-bold text-base shadow-sm flex items-center justify-center transition cursor-pointer"
                title="Agregar a mi pedido" aria-label="Agregar ${safeName} a mi pedido">
          +
        </button>
      </div>

      <div class="p-3.5 sm:p-4 flex flex-col flex-1 justify-between">
        <div>
          <span class="text-[11px] font-bold text-pink-600 uppercase tracking-wide">${safeCategory}</span>
          <h3 class="font-display font-bold text-sm sm:text-base text-gray-800 line-clamp-2 mt-0.5 leading-snug">
            ${safeName}
          </h3>
        </div>

        <div class="mt-3 pt-2.5 border-t border-gray-50">
          <p class="font-bold text-base sm:text-lg text-gray-900">${formatCOP(producto.precio)}</p>
          <span class="mt-2 block text-center w-full py-2 px-3 rounded-xl text-xs font-bold transition-colors ${actionClass}">
            ${actionText}
          </span>
        </div>
      </div>
    `;

    const quickAddBtn = card.querySelector(".quick-add-btn");
    quickAddBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      addToCart(producto.id);
    });

    const cardShareBtn = card.querySelector(".card-share-btn");
    cardShareBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      shareProduct(producto);
    });

    return card;
  };

  // Renderizar Grilla Principal
  const renderProducts = (resetLimit = true) => {
    if (resetLimit) {
      visibleLimit = PAGE_SIZE;
    }

    const sectionProducts = PRODUCTOS.filter((item) => item.seccion === currentSection);
    const normalizedQuery = normalizeText(searchQuery);

    const filtered = sectionProducts.filter((item) => {
      const matchesCategory = currentCategory === "Todos" || item.categoria === currentCategory;
      const matchesSearch =
        !normalizedQuery ||
        normalizeText(item.nombre).includes(normalizedQuery) ||
        normalizeText(item.codigo).includes(normalizedQuery) ||
        normalizeText(item.categoria).includes(normalizedQuery) ||
        normalizeText(item.descripcion).includes(normalizedQuery) ||
        normalizeText(item.especificaciones).includes(normalizedQuery);
      const matchesAvailability = !onlyAvailable || item.disponible;

      return matchesCategory && matchesSearch && matchesAvailability;
    });

    const sorted = sortProducts(filtered);
    const visibleItems = sorted.slice(0, visibleLimit);

    const nombreSeccion = currentSection === "munecas" ? "Muñecas" : "Juguetería";
    resultsCounter.textContent = `Sección ${nombreSeccion} • Mostrando ${visibleItems.length} de ${sorted.length} productos`;

    productsGrid.innerHTML = "";

    if (sorted.length === 0) {
      emptyState.classList.remove("hidden");
      loadMoreContainer.classList.add("hidden");
      return;
    }

    emptyState.classList.add("hidden");

    const fragment = document.createDocumentFragment();
    visibleItems.forEach((producto) => {
      fragment.appendChild(createProductCard(producto));
    });
    productsGrid.appendChild(fragment);

    if (sorted.length > visibleLimit) {
      const restantes = sorted.length - visibleLimit;
      loadMoreBtn.textContent = `Mostrar más productos (${restantes} restantes)`;
      loadMoreContainer.classList.remove("hidden");
    } else {
      loadMoreContainer.classList.add("hidden");
    }
  };

  // Modal Detalle Producto
  const openModal = (producto, updateUrl = true) => {
    lastFocusedElement = document.activeElement;
    currentModalProduct = producto;

    modalImage.alt = producto.nombre;
    modalImage.onerror = () => {
      modalImage.onerror = null;
      modalImage.src = PLACEHOLDER_IMG;
    };

    modalImage.src = optimizedImage(producto.imagen, true);
    document.getElementById("fullImageLink").href = modalImage.src;
    modalCategory.textContent = producto.categoria;
    modalCode.textContent = `Ref: ${producto.codigo}`;
    modalTitle.textContent = producto.nombre;
    modalPrice.textContent = formatCOP(producto.precio);
    modalDescription.textContent = producto.descripcion;
    modalSpecs.textContent = producto.especificaciones;

    if (producto.disponible) {
      modalBadge.textContent = "Disponible";
      modalBadge.className = "absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800";
      modalWhatsappBtn.className = "w-full sm:w-auto flex-1 py-3 px-4 rounded-2xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center gap-2 shadow-md transition";
      modalWhatsappBtn.textContent = "Pedir por WhatsApp";
    } else {
      modalBadge.textContent = "Agotado";
      modalBadge.className = "absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-gray-200 text-gray-700";
      modalWhatsappBtn.className = "w-full sm:w-auto flex-1 py-3 px-4 rounded-2xl font-bold text-sm text-gray-800 bg-gray-200 hover:bg-gray-300 flex items-center justify-center gap-2 transition";
      modalWhatsappBtn.textContent = "Consultar llegada";
    }

    modalWhatsappBtn.href = buildWhatsappUrl(producto);
    if (updateUrl) syncUrlParams(producto.codigo);

    modal.style.display = "flex";
    document.body.style.overflow = "hidden";
    closeModalBtn.focus();
  };

  const closeModal = () => {
    if (modal.style.display === "none") return;
    modal.style.display = "none";
    document.body.style.overflow = "";
    currentModalProduct = null;
    syncUrlParams();
    if (lastFocusedElement) lastFocusedElement.focus();
  };

  // =========================================================
  // LÓGICA DEL PANEL ADMINISTRADOR
  // =========================================================
  const openAdmin = (e) => {
    if (e) e.preventDefault();
    lastFocusedElement = document.activeElement;
    adminModal.style.display = "flex";
    document.body.style.overflow = "hidden";

    if (isAdminAuthenticated) {
      adminLoginView.style.display = "none";
      adminDashboardView.style.display = "flex";
      renderAdminList();
      adminSearchInput.focus();
    } else {
      adminLoginView.style.display = "flex";
      adminDashboardView.style.display = "none";
      adminPinInput.value = "";
      adminPinError.classList.add("hidden");
      setTimeout(() => adminPinInput.focus(), 80);
    }
  };

  const closeAdmin = () => {
    if (adminModal.style.display === "none") return;
    adminModal.style.display = "none";
    document.body.style.overflow = "";
    if (lastFocusedElement) lastFocusedElement.focus();
  };

  const verifyAdminPin = async () => {
    if (!supabaseClient || adminLoginBtn.disabled) return;
    adminLoginBtn.disabled = true;
    try {
      const {data,error} = await supabaseClient.auth.signInWithPassword({email: adminEmail.value.trim(), password: adminPinInput.value});
      if (error || !["d870e14c-f552-4811-9130-b5e274fe4437", "0102ecae-fb7d-45f8-9d0d-0722c46999db"].includes(data?.user?.id)) throw new Error("Acceso denegado");
      if (!await cargarEstadoRemoto(true)) throw new Error("Inventario no disponible");
      draft = new Set(snapshot.ids.map(Number)); baseVersion = snapshot.version;
      isAdminAuthenticated = true;
      adminPinError.classList.add("hidden"); adminLoginView.style.display = "none"; adminDashboardView.style.display = "flex";
      renderAdminList(); adminSearchInput.focus();
    } catch { await supabaseClient.auth.signOut().catch(()=>{}); adminPinError.classList.remove("hidden"); }
    finally { adminPinInput.value = ""; adminLoginBtn.disabled = false; }
  };

  const renderAdminList = () => {
    const disponiblesCount = PRODUCTOS.filter((p) => !draft.has(Number(p.id))).length;
    const agotadosCount = PRODUCTOS.length - disponiblesCount;
    adminStats.textContent = `Disp: ${disponiblesCount} | Agot: ${agotadosCount}`;

    const normalizedAdminQuery = normalizeText(adminSearchQuery);
    const filtered = PRODUCTOS.filter(
      (p) =>
        !normalizedAdminQuery ||
        normalizeText(p.nombre).includes(normalizedAdminQuery) ||
        normalizeText(p.codigo).includes(normalizedAdminQuery) ||
        normalizeText(p.categoria).includes(normalizedAdminQuery) ||
        normalizeText(p.seccion).includes(normalizedAdminQuery)
    );

    const fragment = document.createDocumentFragment();

    filtered.forEach((producto) => {
      const row = document.createElement("div");
      row.className = "py-2.5 flex items-center justify-between gap-3";
      const etiquetaSeccion = producto.seccion === "munecas" ? "Muñecas" : "Juguetería";

      const safeName = escapeHTML(producto.nombre);
      const safeCategory = escapeHTML(producto.categoria);
      const safeImg = escapeHTML(optimizedImage(producto.imagen));

      row.innerHTML = `
        <div class="flex items-center gap-3 min-w-0">
          <img src="${safeImg}" alt="${safeName}" loading="lazy" onerror="this.onerror=null; this.src='${PLACEHOLDER_IMG}'" class="w-11 h-11 rounded-xl object-contain bg-gray-100 shrink-0" />
          <div class="truncate">
            <p class="font-bold text-sm text-gray-800 truncate">${safeName}</p>
            <p class="text-xs text-gray-600">${formatCOP(producto.precio)} • ${etiquetaSeccion} • ${safeCategory}</p>
          </div>
        </div>

        <button type="button" data-id="${producto.id}"
          aria-label="Cambiar disponibilidad de ${safeName}"
          class="toggle-stock-btn shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            !draft.has(Number(producto.id))
              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
              : "bg-rose-100 text-rose-800 hover:bg-rose-200"
          }">
          ${!draft.has(Number(producto.id)) ? "✓ Disponible" : "✕ Agotado"}
        </button>
      `;

      const toggleBtn = row.querySelector(".toggle-stock-btn");
      toggleBtn.addEventListener("click", () => {
        if (saving) return;
        const id = Number(producto.id);
        if (draft.has(id)) draft.delete(id); else draft.add(id);
        renderAdminList();
      });

      fragment.appendChild(row);
    });

    const published = new Set((snapshot?.ids || []).map(Number));
    const changes = [...new Set([...published,...draft])].filter(id=>published.has(id)!==draft.has(id)).length;
    adminStats.textContent += ` | Pendientes: ${changes}`;
    document.getElementById("saveStockBtn").disabled = saving || !changes;
    document.getElementById("resetPreviewBtn").disabled = saving;
    document.getElementById("logoutBtn").disabled = saving;
    adminListContainer.innerHTML = "";
    adminListContainer.appendChild(fragment);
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
  nombreTienda: "${TIENDA_CONFIG.nombreTienda}"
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

  // =========================================================
  // EVENTOS GENERALES
  // =========================================================
  sectionTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      sectionTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      currentSection = tab.dataset.section;
      currentCategory = "Todos";
      syncUrlParams();
      renderCategoryButtons();
      renderProducts(true);
    });
  });

  // Buscador con debounce de 180ms
  let searchDebounce;
  searchInput.addEventListener("input", (e) => {
    const rawValue = e.target.value;
    clearSearchBtn.classList.toggle("hidden", rawValue.length === 0);

    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      searchQuery = rawValue.trim();
      renderProducts(true);
    }, 180);
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    searchQuery = "";
    clearSearchBtn.classList.add("hidden");
    renderProducts(true);
    searchInput.focus();
  });

  availableOnlyToggle.addEventListener("change", (e) => {
    onlyAvailable = e.target.checked;
    renderProducts(true);
  });

  sortSelect.addEventListener("change", (e) => {
    sortBy = e.target.value;
    renderProducts(true);
  });

  loadMoreBtn.addEventListener("click", () => {
    visibleLimit += PAGE_SIZE;
    renderProducts(false);
  });

  resetFiltersBtn.addEventListener("click", () => {
    searchInput.value = "";
    searchQuery = "";
    clearSearchBtn.classList.add("hidden");
    currentCategory = "Todos";
    onlyAvailable = false;
    availableOnlyToggle.checked = false;
    sortBy = "default";
    sortSelect.value = "default";
    syncUrlParams();
    renderCategoryButtons();
    renderProducts(true);
  });

  // Eventos Modal Producto
  closeModalBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  modalAddToCartBtn.addEventListener("click", () => {
    if (currentModalProduct) {
      addToCart(currentModalProduct.id);
    }
  });

  modalShareBtn.addEventListener("click", () => {
    shareProduct(currentModalProduct);
  });

  // Eventos Lista de Pedido
  if (openCartDesktop) openCartDesktop.addEventListener("click", openCartModal);
  if (openCartMobile) openCartMobile.addEventListener("click", openCartModal);
  if (openCartFloatingBtn) openCartFloatingBtn.addEventListener("click", openCartModal);
  closeCartBtn.addEventListener("click", closeCartModal);
  cartModal.addEventListener("click", (e) => {
    if (e.target === cartModal) closeCartModal();
  });
  clearCartBtn.addEventListener("click", () => {
    cart = [];
    saveCart();
    updateCartUI();
    renderCartModal();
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

  let adminSearchDebounce;
  adminSearchInput.addEventListener("input", (e) => {
    clearTimeout(adminSearchDebounce);
    adminSearchDebounce = setTimeout(() => {
      adminSearchQuery = e.target.value.trim();
      renderAdminList();
    }, 150);
  });

  downloadProductsBtn.addEventListener("click", downloadUpdatedFile);
  document.getElementById("saveStockBtn").addEventListener("click", guardarAgotadosRemoto);
  document.getElementById("refreshStockBtn").addEventListener("click", () => { cargarEstadoRemoto(false); });
  resetPreviewBtn.addEventListener("click", async () => {
    if (saving || !confirm("¿Descartar borrador y recargar inventario?")) return;
    saving = true; renderAdminList();
    try { if (await cargarEstadoRemoto(true)) { draft = new Set(snapshot.ids.map(Number)); baseVersion = snapshot.version; } }
    finally { saving = false; renderAdminList(); }
  });
  document.getElementById("logoutBtn").addEventListener("click", async () => {
    if (saving || !confirm("¿Cerrar sesión? Los cambios sin guardar se perderán.")) return;
    await supabaseClient.auth.signOut(); isAdminAuthenticated = false; draft.clear(); baseVersion = null;
    adminDashboardView.style.display = "none"; adminLoginView.style.display = "flex";
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeCartModal();
      closeAdmin();
    }
  });

  // Inicialización
  loadStateFromUrl();
  renderCategoryButtons();
  renderProducts(true);
  updateCartUI();
  updateStatus();
  cargarEstadoRemoto();
});
