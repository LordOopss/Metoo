# Metoo Baby — Catálogo Web (Muñecas y Juguetería)

Catálogo digital interactivo con sincronización de inventario en vivo mediante Supabase y cotización directa por WhatsApp.

## Estructura del Proyecto

- `index.html`: Estructura principal, metadatos Open Graph para compartir en redes sociales y modales de producto, lista de pedido e inventario.
- `style.css`: Estilos personalizados para pestañas, filtros horizontales y animaciones de modales.
- `productos.js`: Configuración de tienda y catálogo de productos (Muñecas Reborn, Interactivas y Juguetería).
- `app.js`: Lógica de filtrado tolerante a tildes, ordenamiento por precio, paginación incremental, lista de cotización multi-producto por WhatsApp, enlaces directos por producto y panel de administración.

## Funcionalidades Principales

1. **Lista de Pedido Multi-Producto:** Los clientes pueden agregar varios artículos con el botón `+` en cada tarjeta o desde el detalle del producto y enviar todo el pedido consolidado en un solo mensaje de WhatsApp.
2. **Compartir Producto Específico:** Cada modal incluye un botón `Compartir` que copia un enlace directo (`?seccion=...&producto=...`) que abre automáticamente ese producto al visitarlo.
3. **Búsqueda Tolerante a Tildes y Ordenamiento:** Encuentra productos ignorando acentos (`muneca` → `Muñeca`) y permite ordenar por precio o alfabéticamente.
4. **Sincronización en Vivo (Supabase):** Los cambios de disponibilidad realizados desde el panel `Admin` se reflejan en tiempo real para todos los visitantes.
