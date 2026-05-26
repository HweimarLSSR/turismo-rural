const { pool } = require('../config/postgres');
const { normalizarBusqueda, calcularPaginacion } = require('../utils/helpers');

async function listarPublicos(filtros = {}) {
  const { limit, page, offset } = calcularPaginacion(filtros);
  const params = ['aprobado'];
  const where = ['estado = $1'];

  if (filtros.categoria) {
    params.push(filtros.categoria);
    where.push(`categoria = $${params.length}`);
  }

  const busqueda = normalizarBusqueda(filtros.q || filtros.buscar);
  if (busqueda) {
    params.push(busqueda);
    where.push(`(nombre ILIKE $${params.length} OR descripcion ILIKE $${params.length} OR ubicacion ILIKE $${params.length})`);
  }

  params.push(limit, offset);

  const result = await pool.query(
    `SELECT id, nombre, descripcion, categoria, ubicacion, contacto, horarios,
            foto_url, estado, propietario_nombre, creado_en, actualizado_en
     FROM emprendimientos
     WHERE ${where.join(' AND ')}
     ORDER BY creado_en DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return { data: result.rows, meta: { page, limit } };
}

async function buscarPublicoPorId(id) {
  const result = await pool.query(
    `SELECT id, nombre, descripcion, categoria, ubicacion, contacto, horarios,
            foto_url, estado, propietario_nombre, creado_en, actualizado_en
     FROM emprendimientos
     WHERE id = $1 AND estado = 'aprobado'`,
    [id]
  );
  return result.rows[0] || null;
}

async function buscarPorId(id) {
  const result = await pool.query('SELECT * FROM emprendimientos WHERE id = $1', [id]);
  return result.rows[0] || null;
}

async function listarPorPropietario(propietarioId) {
  const result = await pool.query(
    `SELECT *
     FROM emprendimientos
     WHERE propietario_id = $1
     ORDER BY creado_en DESC`,
    [propietarioId]
  );
  return result.rows;
}

async function crear(data) {
  const result = await pool.query(
    `INSERT INTO emprendimientos
      (nombre, descripcion, categoria, ubicacion, contacto, horarios, foto_url,
       estado, propietario_id, propietario_nombre)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'pendiente', $8, $9)
     RETURNING *`,
    [
      data.nombre,
      data.descripcion,
      data.categoria,
      data.ubicacion,
      data.contacto || null,
      data.horarios || null,
      data.foto_url || null,
      data.propietario_id,
      data.propietario_nombre
    ]
  );
  return result.rows[0];
}

async function actualizar(id, data) {
  const camposPermitidos = ['nombre', 'descripcion', 'categoria', 'ubicacion', 'contacto', 'horarios', 'foto_url'];
  const sets = [];
  const values = [];

  camposPermitidos.forEach((campo) => {
    if (Object.prototype.hasOwnProperty.call(data, campo)) {
      values.push(data[campo]);
      sets.push(`${campo} = $${values.length}`);
    }
  });

  values.push('pendiente');
  sets.push(`estado = $${values.length}`);
  sets.push('actualizado_en = NOW()');

  values.push(id);

  const result = await pool.query(
    `UPDATE emprendimientos
     SET ${sets.join(', ')}
     WHERE id = $${values.length}
     RETURNING *`,
    values
  );
  return result.rows[0] || null;
}

async function cambiarEstado(id, estado) {
  const result = await pool.query(
    `UPDATE emprendimientos
     SET estado = $1, actualizado_en = NOW()
     WHERE id = $2
     RETURNING *`,
    [estado, id]
  );
  return result.rows[0] || null;
}

async function eliminar(id) {
  const result = await pool.query('DELETE FROM emprendimientos WHERE id = $1 RETURNING *', [id]);
  return result.rows[0] || null;
}

module.exports = {
  listarPublicos,
  buscarPublicoPorId,
  buscarPorId,
  listarPorPropietario,
  crear,
  actualizar,
  cambiarEstado,
  eliminar
};
