// Root API router. Feature routers are mounted here under /api.
const express = require('express');

function createApiRouter() {
  const router = express.Router();

  // Simple liveness check used to confirm the API is up.
  router.get('/health', (req, res) => {
    res.json({ success: true, data: { status: 'ok' } });
  });

  return router;
}

module.exports = createApiRouter;
