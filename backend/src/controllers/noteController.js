// HTTP layer for notes: read the request, call the service, send the response.
// req.user comes from the auth middleware; req.params.id is already a number (validated).
const asyncHandler = require('../utils/asyncHandler');

/**
 * @param {ReturnType<typeof import('../services/noteService')>} noteService
 */
function createNoteController(noteService) {
  const list = asyncHandler(async (req, res) => {
    const notes = await noteService.listNotes(req.user.id);
    res.json({ success: true, data: { notes } });
  });

  const getOne = asyncHandler(async (req, res) => {
    const note = await noteService.getNote(req.user.id, req.params.id);
    res.json({ success: true, data: { note } });
  });

  const create = asyncHandler(async (req, res) => {
    const note = await noteService.createNote(req.user.id, req.body);
    res.status(201).json({ success: true, data: { note } });
  });

  const update = asyncHandler(async (req, res) => {
    const note = await noteService.updateNote(req.user.id, req.params.id, req.body);
    res.json({ success: true, data: { note } });
  });

  const remove = asyncHandler(async (req, res) => {
    await noteService.deleteNote(req.user.id, req.params.id);
    res.json({ success: true, data: { message: 'Note deleted' } });
  });

  return { list, getOne, create, update, remove };
}

module.exports = createNoteController;
