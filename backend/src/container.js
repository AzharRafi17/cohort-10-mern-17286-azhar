// Wires the real dependencies together: pool -> repositories -> services.
// Tests skip this and pass stubbed services to createApp() instead.
const { pool } = require('./config/db');
const createUserRepository = require('./repositories/userRepository');
const createAuthService = require('./services/authService');

function buildServices() {
  const userRepository = createUserRepository(pool);

  return {
    authService: createAuthService({ userRepository }),
  };
}

module.exports = buildServices;
