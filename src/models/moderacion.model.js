const { pool } = require('../config/postgres');

async function listarPendientes() {
  const result = await pool.query(`
        SELECT 'emprendimiento' AS tipo,
          id,
          nombre,
          descripcion,
          categoria::text AS clasificacion,
           ubicacion,
           foto_url,
           propietario_nombre AS autor_nombre,
           creado_en
    FROM emprendimientos
    WHERE estado = 'pendiente'
    UNION ALL
    SELECT 'atractivo' AS tipo,
           id,
           nombre,
           descripcion,
          tipo::text AS clasificacion,
           ubicacion,
           foto_url,
           registrado_por_nombre AS autor_nombre,
           creado_en
    FROM atractivos
    WHERE estado = 'pendiente'
    ORDER BY creado_en ASC
  `);
  return result.rows;
}

async function obtenerResumen() {
  const result = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM emprendimientos WHERE estado = 'pendiente') AS emprendimientos_pendientes,
      (SELECT COUNT(*)::int FROM atractivos WHERE estado = 'pendiente') AS atractivos_pendientes,
      (SELECT COUNT(*)::int FROM emprendimientos WHERE estado = 'aprobado') AS emprendimientos_aprobados,
      (SELECT COUNT(*)::int FROM atractivos WHERE estado = 'aprobado') AS atractivos_aprobados
  `);
  return result.rows[0];
}

module.exports = { listarPendientes, obtenerResumen };
