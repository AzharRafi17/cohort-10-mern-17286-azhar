// Root API router. Feature routers are mounted here under /api.
const express = require('express');
const createAuthController = require('../controllers/authController');
const createAuthRouter = require('./authRoutes');
const createNoteController = require('../controllers/noteController');
const createNoteRouter = require('./noteRoutes');

/**
 * @param {{
 *   authService: ReturnType<typeof import('../services/authService')>,
 *   noteService: ReturnType<typeof import('../services/noteService')>,
 * }} services
 */
function createApiRouter({ authService, noteService }) {
  const router = express.Router();

  // Simple liveness check used to confirm the API is up.
  router.get('/health', (req, res) => {
    res.json({ success: true, data: { status: 'ok' } });
  });

  router.use('/auth', createAuthRouter(createAuthController(authService)));
  router.use('/notes', createNoteRouter(createNoteController(noteService)));

  return router;
}

module.exports = createApiRouter;
