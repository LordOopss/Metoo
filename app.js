document.addEventListener("DOMContentLoaded", () => {
  // Referencias al DOM
  const productsGrid = document.getElementById("productsGrid");
  const emptyState = document.getElementById("emptyState");
  const searchInput = document.getElementById("searchInput");
  const categoryButtons = document.querySelectorAll(".filter-btn");
  const availableOnlyToggle = document.getElementById("availableOnlyToggle");

  // Referencias al Modal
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

  // Estado de filtros
  let currentCategory = "Todos";
  let searchQuery = "";
  let onlyAvailable = false;

  // Placeholder SVG inline si falta la foto local
  const PLACEHOLDER_IMG = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#FDE8E9"/>
      <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="bold" fill="#E07A82">Metoo Baby</text>
      <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#9CA3AF">Imagen próximamente</text>
    </svg>
  `)}`;

  // Formateador de moneda colombiana (COP)
  const formatCOP = (valor) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }).format(valor);
  };

  // Generar enlace de WhatsApp
  const buildWhatsappUrl = (producto) => {
    const precioTexto = formatCOP(producto.precio);
    const mensaje = producto.disponible
      ? `¡Hola ${TIENDA_CONFIG.nombreTienda}! Me gustaría pedir este juguete:\n\n• *Producto:* ${producto.nombre}\n• *Precio:* ${precioTexto}\n\n¿Me confirman disponibilidad y envío?`
      : `¡Hola ${TIENDA_CONFIG.nombreTienda}! Vi este juguete agotado en el catálogo:\n\n• *Producto:* ${producto.nombre}\n\n¿Cuándo vuelve a estar disponible?`;

    return `https://wa.me/${TIENDA_CONFIG.whatsappNumero}?text=${encodeURIComponent(mensaje)}`;
  };

  // Renderizar tarjetas de productos
  const renderProducts = () => {
    const filtered = PRODUCTOS.filter((item) => {
      const matchesCategory = currentCategory === "Todos" || item.categoria === currentCategory;
      const matchesSearch =
        item.nombre.toLowerCase().includes(searchQuery) ||
        item.descripcion.toLowerCase().includes(searchQuery);
      const matchesAvailability = !onlyAvailable || item.disponible;

      return matchesCategory && matchesSearch && matchesAvailability;
    });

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

      const badgeClass = producto.disponible
        ? "bg-emerald-100 text-emerald-700"
        : "bg-gray-200 text-gray-600";
      const badgeText = producto.disponible ? "Disponible" : "Agotado";
      const imgOpacity = producto.disponible ? "" : "opacity-60 grayscale-[30%]";

      const btnClass = producto.disponible
        ? "bg-pastel-mint text-teal-800 group-hover:bg-pastel-mintDark group-hover:text-white"
        : "bg-gray-100 text-gray-500";
      const btnText = producto.disponible ? "Ver y Pedir" : "Consultar llegada";

      card.innerHTML = `
        <div class="relative aspect-square bg-pastel-sky/40 overflow-hidden">
          <img src="${producto.imagen}"
               alt="${producto.nombre}"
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

  // Abrir Modal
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
      modalWhatsappBtn.innerHTML = `
        <svg class="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824z"/></svg>
        Pedir por WhatsApp
      `;
    } else {
      modalBadge.textContent = "Agotado";
      modalBadge.className = "absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-gray-200 text-gray-700";
      modalWhatsappBtn.className = "mt-6 w-full py-3.5 px-5 rounded-2xl font-bold text-gray-700 bg-gray-200 hover:bg-gray-300 flex items-center justify-center gap-2 transition";
      modalWhatsappBtn.innerHTML = `Consultar próxima llegada por WhatsApp`;
    }

    modalWhatsappBtn.href = buildWhatsappUrl(producto);

    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.style.overflow = "hidden";
  };

  // Cerrar Modal
  const closeModal = () => {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.style.overflow = "";
  };

  // Eventos de filtros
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
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.classList.contains("hidden")) closeModal();
  });

  // Inicializar catálogo
  renderProducts();
});