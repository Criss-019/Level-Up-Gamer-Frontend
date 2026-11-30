/**
 * Normaliza los DTO de producto provenientes del backend Spring Boot
 * para su consumo uniforme en las vistas del frontend.
 */
export function normalizarProductoApi(producto) {
  return {
    ...producto,
    categoria: producto.categoriaNombre || producto.categoria || 'Gamer',
    activo: producto.activo !== false
  };
}

export function normalizarListaProductos(data) {
  if (!Array.isArray(data)) return [];
  return data.map(normalizarProductoApi);
}
