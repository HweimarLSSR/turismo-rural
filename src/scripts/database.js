const fs = require('fs');
const path = require('path');
const { pool } = require('../config/postgres');

async function runSqlFile(filePath) {
  const sql = fs.readFileSync(filePath, 'utf8').trim();
  if (!sql) return;
  await pool.query(sql);
}

async function runDirectory(relativeDirectory) {
  const directory = path.join(__dirname, '..', '..', '..', relativeDirectory);
  if (!fs.existsSync(directory)) return [];

  const files = fs
    .readdirSync(directory)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  for (const file of files) {
    await runSqlFile(path.join(directory, file));
  }

  return files;
}

async function runMigrationsIfEnabled() {
  if (String(process.env.AUTO_MIGRATE || '').toLowerCase() !== 'true') return;
  const files = await runDirectory('database/migrations');
  console.log(`Migraciones aplicadas: ${files.length}`);
}

async function runSeedsIfEnabled() {
  if (String(process.env.AUTO_SEED || '').toLowerCase() !== 'true') return;
  const files = await runDirectory('database/seeds');
  console.log(`Seeds aplicados: ${files.length}`);
}

module.exports = { runMigrationsIfEnabled, runSeedsIfEnabled };
