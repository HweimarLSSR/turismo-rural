const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

pool.on('error', (error) => {
  console.error('Error inesperado en PostgreSQL:', error.message);
});

async function testConnection() {
  const result = await pool.query('SELECT NOW() AS fecha_servidor');
  console.log('Conexión a PostgreSQL OK:', result.rows[0].fecha_servidor);
}

module.exports = { pool, testConnection };