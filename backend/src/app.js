// Builds the Express app. server.js starts it; tests import it directly.
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const config = require('./config/env');
const httpLogger = require('./middleware/httpLogger');
const createApiRouter = require('./routes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const buildServices = require('./container');

/**
 * @param {ReturnType<typeof buildServices>} [services] - real services by default; tests pass stubs.
 */
function createApp(services = buildServices()) {
  const app = express();

  app.use(httpLogger); // first, so even rejected requests are logged
  app.use(helmet()); // secure HTTP headers
  app.use(cors({ origin: config.clientUrl })); // only our frontend may call the API
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', createApiRouter(services));

  // These two must stay last: unknown routes -> 404, then the global error handler.
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
