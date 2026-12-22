// /api/notes routes. Every route requires a logged-in user.
const express = require('express');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const { noteBodySchema, noteIdParamsSchema } = require('../validators/noteSchemas');

/**
 * @param {ReturnType<typeof import('../controllers/noteController')>} controller
 */
function createNoteRouter(controller) {
  const router = express.Router();
  const validId = validate(noteIdParamsSchema, 'params');
  const validBody = validate(noteBodySchema);

  router.use(authenticate);

  router.get('/', controller.list);
  router.post('/', validBody, controller.create);
  router.get('/:id', validId, controller.getOne);
  router.put('/:id', validId, validBody, controller.update);
  router.delete('/:id', validId, controller.remove);

  return router;
}

module.exports = createNoteRouter;
