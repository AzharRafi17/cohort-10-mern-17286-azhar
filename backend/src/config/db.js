// MySQL connection pool shared by all repositories.
const mysql = require('mysql2/promise');
const config = require('./env');

const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  allowPublicKeyRetrieval: config.db.allowPublicKeyRetrieval,
  waitForConnections: true,
  connectionLimit: 10,
  // Keep DATETIME/TIMESTAMP values as JS Date objects in UTC.
  timezone: 'Z',
});

/**
 * Opens one connection and pings the server, so startup fails fast
 * when the database is unreachable.
 * @returns {Promise<void>}
 */
async function checkConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
  } finally {
    connection.release();
  }
}

module.exports = { pool, checkConnection };
