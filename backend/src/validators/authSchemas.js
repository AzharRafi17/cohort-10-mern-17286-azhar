// zod schemas for the auth request bodies.
const { z } = require('zod');

const email = z
  .string('Email is required')
  .trim()
  .toLowerCase()
  .pipe(z.email('Please enter a valid email address').max(150, 'Email must be at most 150 characters'));

const signupSchema = z.object({
  name: z
    .string('Name is required')
    .trim()
    .min(1, 'Name is required')
    .max(100, 'Name must be at most 100 characters'),
  email,
  password: z
    .string('Password is required')
    .min(6, 'Password must be at least 6 characters')
    .max(72, 'Password must be at most 72 characters'), // bcrypt only uses the first 72 bytes
});

const loginSchema = z.object({
  email,
  password: z.string('Password is required').min(1, 'Password is required'),
});

module.exports = { signupSchema, loginSchema };
