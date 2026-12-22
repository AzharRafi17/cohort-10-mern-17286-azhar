// Central Pino logger. Every module logs through this instance.
const pino = require('pino');
const config = require('../config/env');

// Values at these paths are replaced with "[Redacted]" in every log line.
const REDACT_PATHS = [
  'password',
  '*.password',
  'req.headers.authorization',
  'req.headers.cookie',
  'res.headers["set-cookie"]',
  'err.body', // raw request body attached to JSON parse errors
];

// Human-readable output in development only; plain JSON everywhere else.
const transport = config.isDevelopment
  ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:standard', ignore: 'pid,hostname' } }
  : undefined;

const logger = pino({
  level: config.isTest ? 'silent' : config.logLevel,
  redact: { paths: REDACT_PATHS, censor: '[Redacted]' },
  transport,
});

module.exports = logger;
