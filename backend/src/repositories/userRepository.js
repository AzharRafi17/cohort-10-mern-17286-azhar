// Data access for the users table. All queries are parameterized (?).

/**
 * @typedef {Object} PublicUser
 * @property {number} id
 * @property {string} name
 * @property {string} email
 * @property {Date} createdAt
 */

/**
 * @typedef {PublicUser & { passwordHash: string }} UserWithPassword
 */

/**
 * @param {import('mysql2/promise').Pool} pool
 */
function createUserRepository(pool) {
  /**
   * Finds a user by email, including the password hash (used only for login checks).
   * @param {string} email
   * @returns {Promise<UserWithPassword|null>}
   */
  async function findByEmail(email) {
    const [rows] = await pool.execute(
      'SELECT id, name, email, password_hash AS passwordHash, created_at AS createdAt FROM users WHERE email = ?',
      [email],
    );
    return rows[0] || null;
  }

  /**
   * Finds a user by id, without the password hash.
   * @param {number} id
   * @returns {Promise<PublicUser|null>}
   */
  async function findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, name, email, created_at AS createdAt FROM users WHERE id = ?',
      [id],
    );
    return rows[0] || null;
  }

  /**
   * Inserts a new user and returns its id.
   * @param {{ name: string, email: string, passwordHash: string }} user
   * @returns {Promise<number>}
   */
  async function create({ name, email, passwordHash }) {
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash],
    );
    return result.insertId;
  }

  return { findByEmail, findById, create };
}

module.exports = createUserRepository;
