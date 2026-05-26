const { pool } = require('../config/postgres');
const { normalizarBusqueda, calcularPaginacion } = require('../utils/helpers');

async function listarPublicos(filtros = {}) {
  const { limit, page, offset } = calcularPaginacion(filtros);
  const params = ['aprobado'];
  const where = ['estado = $1'];

  if (filtros.tipo) {
    params.push(filtros.tipo);
    where.push(`tipo = $${params.length}`);
  }

  const busqueda = normalizarBusqueda(filtros.q || filtros.buscar);
  if (busqueda) {
    params.push(busqueda);
    where.push(`(nombre ILIKE $${params.length} OR descripcion ILIKE $${params.length} OR ubicacion ILIKE $${params.length})`);
  }

  params.push(limit, offset);

  const result = await pool.query(
    `SELECT id, nombre, descripcion, tipo, ubicacion, recomendaciones,
            foto_url, estado, registrado_por_nombre, creado_en, actualizado_en
     FROM atractivos
     WHERE ${where.join(' AND ')}
     ORDER BY creado_en DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return { data: result.rows, meta: { page, limit } };
}

async function buscarPublicoPorId(id) {
  const result = await pool.query(
    `SELECT id, nombre, descripcion, tipo, ubicacion, recomendaciones,
            foto_url, estado, registrado_por_nombre, creado_en, actualizado_en
     FROM atractivos
     WHERE id = $1 AND estado = 'aprobado'`,
    [id]
  );
  return result.rows[0] || null;
}

async function buscarPorId(id) {
  const result = await pool.query('SELECT * FROM atractivos WHERE id = $1', [id]);
  return result.rows[0] || null;
}

async function crear(data) {
  const result = await pool.query(
    `INSERT INTO atractivos
      (nombre, descripcion, tipo, ubicacion, recomendaciones, foto_url,
       estado, registrado_por_id, registrado_por_nombre)
     VALUES ($1, $2, $3, $4, $5, $6, 'pendiente', $7, $8)
     RETURNING *`,
    [
      data.nombre,
      data.descripcion,
      data.tipo,
      data.ubicacion,
      data.recomendaciones || null,
      data.foto_url || null,
      data.registrado_por_id,
      data.registrado_por_nombre
    ]
  );
  return result.rows[0];
}

async function cambiarEstado(id, estado) {
  const result = await pool.query(
    `UPDATE atractivos
     SET estado = $1, actualizado_en = NOW()
     WHERE id = $2
     RETURNING *`,
    [estado, id]
  );
  return result.rows[0] || null;
}

module.exports = {
  listarPublicos,
  buscarPublicoPorId,
  buscarPorId,
  crear,
  cambiarEstado
};
