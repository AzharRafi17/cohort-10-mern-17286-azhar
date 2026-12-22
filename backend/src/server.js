// Entry point: checks the database, then starts the HTTP server.
const config = require('./config/env');
const logger = require('./utils/logger');
const { checkConnection } = require('./config/db');
const createApp = require('./app');

// Last-resort handlers: log the problem, then exit so the process can be restarted cleanly.
process.on('unhandledRejection', (reason) => {
  logger.fatal({ err: reason }, 'Unhandled promise rejection');
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  logger.fatal({ err }, 'Uncaught exception');
  process.exit(1);
});

async function start() {
  await checkConnection();
  logger.info({ host: config.db.host, database: config.db.database }, 'Connected to MySQL');

  const app = createApp();
  app.listen(config.port, () => {
    logger.info({ port: config.port, env: config.nodeEnv }, 'Server started');
  });
}

start().catch((err) => {
  logger.fatal({ err }, 'Failed to start server');
  process.exit(1);
});
