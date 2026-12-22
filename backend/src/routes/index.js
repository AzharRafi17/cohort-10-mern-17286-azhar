// Root API router. Feature routers are mounted here under /api.
const express = require('express');
const createAuthController = require('../controllers/authController');
const createAuthRouter = require('./authRoutes');

/**
 * @param {{ authService: ReturnType<typeof import('../services/authService')> }} services
 */
function createApiRouter({ authService }) {
  const router = express.Router();

  // Simple liveness check used to confirm the API is up.
  router.get('/health', (req, res) => {
    res.json({ success: true, data: { status: 'ok' } });
  });

  router.use('/auth', createAuthRouter(createAuthController(authService)));

  return router;
}

module.exports = createApiRouter;
