// Applies sql/schema.sql to the database configured in .env.
// Usage: npm run db:init
const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');
const config = require('../src/config/env');
const logger = require('../src/utils/logger');

const SCHEMA_FILE = path.resolve(__dirname, '../sql/schema.sql');

async function main() {
  const schema = fs.readFileSync(SCHEMA_FILE, 'utf8');
  // multipleStatements is enabled only for this one-off script, never in the app pool.
  const connection = await mysql.createConnection({ ...config.db, multipleStatements: true });
  try {
    await connection.query(schema);
    logger.info({ database: config.db.database }, 'Schema applied');
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  logger.fatal({ err }, 'Failed to apply schema');
  process.exitCode = 1;
});
