// /api/auth routes.
const express = require('express');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const { signupSchema, loginSchema } = require('../validators/authSchemas');

/**
 * @param {ReturnType<typeof import('../controllers/authController')>} controller
 */
function createAuthRouter(controller) {
  const router = express.Router();

  router.post('/signup', validate(signupSchema), controller.signup);
  router.post('/login', validate(loginSchema), controller.login);
  router.post('/logout', authenticate, controller.logout);
  router.get('/me', authenticate, controller.me);

  return router;
}

module.exports = createAuthRouter;
