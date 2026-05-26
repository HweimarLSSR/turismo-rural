const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || 'db_turismo',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || 'root',
  max: Number(process.env.DB_POOL_MAX || 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

pool.on('error', (error) => {
  console.error('Error inesperado en PostgreSQL:', error.message);
});

async function testConnection() {
  const result = await pool.query('SELECT NOW() AS fecha_servidor');
  console.log('Conexión a PostgreSQL OK:', result.rows[0].fecha_servidor);
}

module.exports = { pool, testConnection };
