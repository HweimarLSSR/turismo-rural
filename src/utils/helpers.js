function normalizarTexto(valor) {
  if (valor === undefined || valor === null) return null;
  const texto = String(valor).trim();
  return texto.length > 0 ? texto : null;
}

function normalizarBusqueda(valor) {
  const texto = normalizarTexto(valor);
  return texto ? `%${texto}%` : null;
}

function getUsuarioId(usuario) {
  return usuario?.userId || usuario?.id || usuario?.sub || usuario?.usuario_id;
}

function getUsuarioNombre(usuario) {
  return usuario?.nombre || usuario?.name || usuario?.email || 'Usuario sin nombre';
}

function calcularPaginacion(query) {
  const limit = Math.min(Number(query.limit || 20), 50);
  const page = Math.max(Number(query.page || 1), 1);
  const offset = (page - 1) * limit;
  return { limit, page, offset };
}

function construirFotoUrl(file) {
  return file ? `/uploads/${file.filename}` : null;
}

module.exports = {
  normalizarTexto,
  normalizarBusqueda,
  getUsuarioId,
  getUsuarioNombre,
  calcularPaginacion,
  construirFotoUrl
};
