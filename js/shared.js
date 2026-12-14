  // Configuración Supabase
  const SUPABASE_URL = "https://vyvchldlijadjivhfvft.supabase.co";
  const SUPABASE_KEY = "sb_publishable_j_KJkzyw041wRUsTPvvf5w_CXjl7O5w";
  const STORE_ROW_ID = "metoo_baby";

  const supabaseClient =
    window.supabase && SUPABASE_URL.startsWith("http")
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: document.body.dataset.page === "admin" } })
      : null;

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

