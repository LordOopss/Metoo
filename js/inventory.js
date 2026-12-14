  const aplicarAgotadosDesdeIds = (ids) => {
    const setAgotados = new Set(Array.isArray(ids) ? ids.map(Number) : []);
    PRODUCTOS.forEach((p) => {
      p.disponible = !setAgotados.has(Number(p.id));
    });
  };

  const CACHE = "metoo_stock_v3";
  let snapshot = null, request = null, unused = null;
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
    updateStatus(); document.dispatchEvent(new Event("metoo:stock"));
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
