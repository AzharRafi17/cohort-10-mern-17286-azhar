// Creates one demo user with sample notes, for demos and local testing.
// Usage: npm run db:seed   (needs DEMO_USER_PASSWORD in .env)
// It goes through the real services, so the password is hashed with bcrypt and the
// note HTML is sanitized exactly like data coming from the API. Safe to run twice.
const config = require('../src/config/env');
const logger = require('../src/utils/logger');
const { pool } = require('../src/config/db');
const createUserRepository = require('../src/repositories/userRepository');
const createNoteRepository = require('../src/repositories/noteRepository');
const createAuthService = require('../src/services/authService');
const createNoteService = require('../src/services/noteService');

const DEMO_USER = {
  name: 'Demo User',
  email: (process.env.DEMO_USER_EMAIL || 'demo@notesapp.local').toLowerCase(),
  password: process.env.DEMO_USER_PASSWORD,
};

const SAMPLE_NOTES = [
  {
    title: 'Welcome to Notes App',
    content:
      '<h2>Hello!</h2><p>This is your private notes space. Only <strong>you</strong> can see these notes.</p>' +
      '<p>Use the <em>New Note</em> button on the dashboard to write something new.</p>',
  },
  {
    title: 'Shopping list',
    content:
      '<ol><li data-list="bullet">Milk</li><li data-list="bullet">Eggs</li>' +
      '<li data-list="bullet">Bread</li><li data-list="bullet">Coffee</li></ol>',
  },
  {
    title: 'Cohort 10 assignment checklist',
    content:
      '<ol><li data-list="ordered">Backend API with Express and MySQL</li>' +
      '<li data-list="ordered">React frontend with protected routes</li>' +
      '<li data-list="ordered">Unit tests with Mocha and Jest</li>' +
      '<li data-list="ordered">SonarQube scan</li></ol>',
  },
  {
    title: 'Meeting notes',
    content:
      '<p><strong>Topic:</strong> Sprint planning</p><blockquote>Ship the frontend demo on Thursday.</blockquote>' +
      '<p>Action items: finish the dashboard, then write tests.</p>',
  },
  {
    title: 'Useful links',
    content:
      '<p>Express docs: <a href="https://expressjs.com">expressjs.com</a></p>' +
      '<p>React docs: <a href="https://react.dev">react.dev</a></p>',
  },
];

async function findOrCreateDemoUser(userRepository, authService) {
  const existing = await userRepository.findByEmail(DEMO_USER.email);
  if (existing) {
    logger.info({ email: DEMO_USER.email }, 'Demo user already exists');
    return existing;
  }
  const { user } = await authService.signup(DEMO_USER);
  return user;
}

async function main() {
  if (!DEMO_USER.password || DEMO_USER.password.length < 6) {
    throw new Error('Set DEMO_USER_PASSWORD (at least 6 characters) in backend/.env');
  }

  const userRepository = createUserRepository(pool);
  const noteRepository = createNoteRepository(pool);
  const authService = createAuthService({ userRepository });
  const noteService = createNoteService({ noteRepository });

  const user = await findOrCreateDemoUser(userRepository, authService);

  const existingNotes = await noteService.listNotes(user.id);
  if (existingNotes.length > 0) {
    logger.info({ userId: user.id, notes: existingNotes.length }, 'Demo notes already exist, nothing to add');
    return;
  }

  for (const note of SAMPLE_NOTES) {
    await noteService.createNote(user.id, note);
  }
  logger.info(
    { database: config.db.database, email: DEMO_USER.email, notes: SAMPLE_NOTES.length },
    'Seed complete: log in with the demo email and DEMO_USER_PASSWORD',
  );
}

main()
  .catch((err) => {
    logger.fatal({ err }, 'Seeding failed');
    process.exitCode = 1;
  })
  .finally(() => pool.end());
