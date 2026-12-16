-- Ejecutar exclusivamente en Cloudflare D1 (no Supabase).
CREATE TABLE IF NOT EXISTS metoo_ai_quota (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  day TEXT NOT NULL,
  used INTEGER NOT NULL CHECK (used BETWEEN 0 AND 20),
  last INTEGER NOT NULL
);
INSERT OR IGNORE INTO metoo_ai_quota (id, day, used, last) VALUES (1, '', 0, 0);
