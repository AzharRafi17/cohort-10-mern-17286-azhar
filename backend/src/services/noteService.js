// Business logic for notes. Every operation is scoped to the logged-in user:
// a note that belongs to someone else is treated exactly like a missing note (404).
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const sanitizeNoteHtml = require('../utils/sanitizeNoteHtml');

const NOTE_NOT_FOUND = 'Note not found';

/**
 * @param {{ noteRepository: ReturnType<typeof import('../repositories/noteRepository')> }} deps
 */
function createNoteService({ noteRepository }) {
  /**
   * @param {number} userId
   * @returns {Promise<import('../repositories/noteRepository').Note[]>}
   */
  function listNotes(userId) {
    return noteRepository.findAllByUser(userId);
  }

  /**
   * @param {number} userId
   * @param {number} noteId
   * @returns {Promise<import('../repositories/noteRepository').Note>}
   */
  async function getNote(userId, noteId) {
    const note = await noteRepository.findByIdAndUser(noteId, userId);
    if (!note) throw AppError.notFound(NOTE_NOT_FOUND);
    return note;
  }

  /**
   * @param {number} userId
   * @param {{ title: string, content?: string }} input
   * @returns {Promise<import('../repositories/noteRepository').Note>}
   */
  async function createNote(userId, { title, content }) {
    const noteId = await noteRepository.create({ userId, title, content: sanitizeNoteHtml(content) });
    logger.info({ userId, noteId }, 'Note created');
    return getNote(userId, noteId);
  }

  /**
   * @param {number} userId
   * @param {number} noteId
   * @param {{ title: string, content?: string }} input
   * @returns {Promise<import('../repositories/noteRepository').Note>}
   */
  async function updateNote(userId, noteId, { title, content }) {
    await getNote(userId, noteId); // 404 if missing or not the user's note
    await noteRepository.update(noteId, userId, { title, content: sanitizeNoteHtml(content) });
    logger.info({ userId, noteId }, 'Note updated');
    return getNote(userId, noteId);
  }

  /**
   * @param {number} userId
   * @param {number} noteId
   * @returns {Promise<void>}
   */
  async function deleteNote(userId, noteId) {
    const deleted = await noteRepository.remove(noteId, userId);
    if (deleted === 0) throw AppError.notFound(NOTE_NOT_FOUND);
    logger.info({ userId, noteId }, 'Note deleted');
  }

  return { listNotes, getNote, createNote, updateNote, deleteNote };
}

module.exports = createNoteService;
