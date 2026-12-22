// Wires the real dependencies together: pool -> repositories -> services.
// Tests skip this and pass stubbed services to createApp() instead.
const { pool } = require('./config/db');
const createUserRepository = require('./repositories/userRepository');
const createAuthService = require('./services/authService');
const createNoteRepository = require('./repositories/noteRepository');
const createNoteService = require('./services/noteService');

function buildServices() {
  const userRepository = createUserRepository(pool);
  const noteRepository = createNoteRepository(pool);

  return {
    authService: createAuthService({ userRepository }),
    noteService: createNoteService({ noteRepository }),
  };
}

module.exports = buildServices;
