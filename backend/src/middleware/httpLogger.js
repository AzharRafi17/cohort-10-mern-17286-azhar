// Logs every HTTP request and its response (method, url, status, duration).
const pinoHttp = require('pino-http');
const logger = require('../utils/logger');

/**
 * Picks the log level from the response status code.
 * @returns {'error'|'warn'|'info'}
 */
function customLogLevel(req, res, err) {
  if (err || res.statusCode >= 500) return 'error';
  if (res.statusCode >= 400) return 'warn';
  return 'info';
}

const httpLogger = pinoHttp({
  logger,
  customLogLevel,
  // Keep request/response logs short: no full header dump.
  serializers: {
    req: (req) => ({ id: req.id, method: req.method, url: req.url }),
    res: (res) => ({ statusCode: res.statusCode }),
  },
});

module.exports = httpLogger;
