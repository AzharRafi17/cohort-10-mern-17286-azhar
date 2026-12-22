// Business logic for sign up, log in, log out and the current user's profile.
const bcrypt = require('bcrypt');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const token = require('../utils/token');

const SALT_ROUNDS = 10;
const INVALID_CREDENTIALS = 'Invalid email or password';

/**
 * Removes the password hash so it can never reach a response.
 * @param {import('../repositories/userRepository').UserWithPassword} user
 * @returns {import('../repositories/userRepository').PublicUser}
 */
function toPublicUser({ id, name, email, createdAt }) {
  return { id, name, email, createdAt };
}

/**
 * @param {{ userRepository: ReturnType<typeof import('../repositories/userRepository')> }} deps
 */
function createAuthService({ userRepository }) {
  /**
   * @param {{ name: string, email: string, password: string }} input
   * @returns {Promise<{ user: import('../repositories/userRepository').PublicUser, token: string }>}
   */
  async function signup({ name, email, password }) {
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      logger.warn({ email }, 'Signup failed: email already registered');
      throw AppError.conflict('Email is already registered');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const id = await userRepository.create({ name, email, passwordHash });
    const user = await userRepository.findById(id);

    logger.info({ userId: id, email }, 'User signed up');
    return { user, token: token.signToken(user) };
  }

  /**
   * @param {{ email: string, password: string }} input
   * @returns {Promise<{ user: import('../repositories/userRepository').PublicUser, token: string }>}
   */
  async function login({ email, password }) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      logger.warn({ email }, 'Login failed: unknown email');
      throw AppError.unauthorized(INVALID_CREDENTIALS);
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      logger.warn({ userId: user.id, email }, 'Login failed: wrong password');
      throw AppError.unauthorized(INVALID_CREDENTIALS);
    }

    logger.info({ userId: user.id, email }, 'User logged in');
    return { user: toPublicUser(user), token: token.signToken(user) };
  }

  /**
   * JWTs are stateless, so logout is recorded here and the client deletes its token.
   * @param {{ id: number, email: string }} authUser
   */
  function logout(authUser) {
    logger.info({ userId: authUser.id, email: authUser.email }, 'User logged out');
  }

  /**
   * @param {number} userId
   * @returns {Promise<import('../repositories/userRepository').PublicUser>}
   */
  async function getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw AppError.notFound('User not found');
    return user;
  }

  return { signup, login, logout, getProfile };
}

module.exports = createAuthService;
