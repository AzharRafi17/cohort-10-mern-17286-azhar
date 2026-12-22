// zod schemas for note requests.
const { z } = require('zod');

const INVALID_ID = 'Invalid note id';

// Used for both create (POST) and update (PUT).
const noteBodySchema = z.object({
  title: z
    .string('Title is required')
    .trim()
    .min(1, 'Title is required')
    .max(200, 'Title must be at most 200 characters'),
  content: z.string('Content must be text').optional().default(''),
});

const noteIdParamsSchema = z.object({
  id: z.coerce.number(INVALID_ID).int(INVALID_ID).positive(INVALID_ID),
});

module.exports = { noteBodySchema, noteIdParamsSchema };
