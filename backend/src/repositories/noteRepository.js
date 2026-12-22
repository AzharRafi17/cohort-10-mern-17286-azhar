// Data access for the notes table. All queries are parameterized (?),
// and every query is filtered by user_id so users only ever touch their own notes.

/**
 * @typedef {Object} Note
 * @property {number} id
 * @property {string} title
 * @property {string|null} content
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

const NOTE_COLUMNS = 'id, title, content, created_at AS createdAt, updated_at AS updatedAt';

/**
 * @param {import('mysql2/promise').Pool} pool
 */
function createNoteRepository(pool) {
  /**
   * @param {number} userId
   * @returns {Promise<Note[]>} newest first
   */
  async function findAllByUser(userId) {
    const [rows] = await pool.execute(
      `SELECT ${NOTE_COLUMNS} FROM notes WHERE user_id = ? ORDER BY updated_at DESC, id DESC`,
      [userId],
    );
    return rows;
  }

  /**
   * @param {number} id
   * @param {number} userId
   * @returns {Promise<Note|null>}
   */
  async function findByIdAndUser(id, userId) {
    const [rows] = await pool.execute(`SELECT ${NOTE_COLUMNS} FROM notes WHERE id = ? AND user_id = ?`, [
      id,
      userId,
    ]);
    return rows[0] || null;
  }

  /**
   * @param {{ userId: number, title: string, content: string }} note
   * @returns {Promise<number>} the new note id
   */
  async function create({ userId, title, content }) {
    const [result] = await pool.execute('INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)', [
      userId,
      title,
      content,
    ]);
    return result.insertId;
  }

  /**
   * @param {number} id
   * @param {number} userId
   * @param {{ title: string, content: string }} changes
   * @returns {Promise<number>} affected rows (0 when the note is not the user's)
   */
  async function update(id, userId, { title, content }) {
    const [result] = await pool.execute('UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?', [
      title,
      content,
      id,
      userId,
    ]);
    return result.affectedRows;
  }

  /**
   * @param {number} id
   * @param {number} userId
   * @returns {Promise<number>} affected rows (0 when the note is not the user's)
   */
  async function remove(id, userId) {
    const [result] = await pool.execute('DELETE FROM notes WHERE id = ? AND user_id = ?', [id, userId]);
    return result.affectedRows;
  }

  return { findAllByUser, findByIdAndUser, create, update, remove };
}

module.exports = createNoteRepository;
