document.addEventListener("DOMContentLoaded", () => {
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

  let adminSearchQuery = "", isAdminAuthenticated = false, draft = new Set(), baseVersion = null, saving = false;
  const toastNotification = document.getElementById("toastNotification");
  let toastTimer = null;
  const showToast = (msg) => {
    toastNotification.textContent = msg;
    toastNotification.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNotification.classList.add("hidden");
    }, 2400);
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

  const verifyAdminLogin = async () => {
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
    const fileContent = `const TIENDA_CONFIG = ${JSON.stringify(TIENDA_CONFIG, null, 2)};\nconst MODELOS_AGOTADOS = ${JSON.stringify(agotadosIds)};\nconst METOO_LAST_ID = ${Math.max(typeof METOO_LAST_ID === "number" ? METOO_LAST_ID : 0, ...PRODUCTOS.map(p => p.id), 0)};\nconst PRODUCTOS = ${JSON.stringify(PRODUCTOS, null, 2)};\n`;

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

  adminLoginBtn.addEventListener("click", verifyAdminLogin);
  adminPinInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") verifyAdminLogin();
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


});
