// Cleans rich-text HTML from the editor before it is saved (prevents stored XSS).
// Only the tags and attributes the Quill editor produces are kept; scripts,
// event handlers (onclick...) and javascript: links are removed.
const sanitizeHtml = require('sanitize-html');

const OPTIONS = {
  allowedTags: [
    'p', 'br', 'h1', 'h2', 'h3', 'strong', 'b', 'em', 'i', 'u', 's',
    'blockquote', 'pre', 'code', 'ol', 'ul', 'li', 'a', 'span',
  ],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    li: ['data-list'], // Quill 2 marks bullet/ordered list items with this
  },
  allowedClasses: { '*': ['ql-*'] }, // Quill alignment/indent/code classes only
  allowedSchemes: ['http', 'https', 'mailto'],
  transformTags: {
    // Links open in a new tab without giving that page access to ours.
    a: sanitizeHtml.simpleTransform('a', { target: '_blank', rel: 'noopener noreferrer' }),
  },
};

/**
 * @param {string} [html]
 * @returns {string} safe HTML
 */
function sanitizeNoteHtml(html = '') {
  return sanitizeHtml(html, OPTIONS);
}

module.exports = sanitizeNoteHtml;
