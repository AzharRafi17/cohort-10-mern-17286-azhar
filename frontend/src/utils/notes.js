// Display helpers for notes.

const PREVIEW_LENGTH = 140;
// End of a paragraph, heading, list item, quote, code block, or a line break.
const BLOCK_END = /<\/(?:p|h[1-6]|li|blockquote|pre)>|<br\s*\/?>/gi;

/**
 * Turns note HTML into a short plain-text preview.
 * DOMParser builds an inert document (no scripts run, no images load), and we only
 * read its text, so the preview can never inject HTML into the page.
 * @param {string|null} html
 * @returns {string}
 */
export function htmlToPreview(html) {
  if (!html) return '';
  // Add a space after each block so "<li>Milk</li><li>Eggs</li>" reads "Milk Eggs".
  const spaced = html.replace(BLOCK_END, '$& ');
  const text = new DOMParser().parseFromString(spaced, 'text/html').body.textContent || '';
  const singleLine = text.replace(/\s+/g, ' ').trim();
  return singleLine.length > PREVIEW_LENGTH ? `${singleLine.slice(0, PREVIEW_LENGTH)}…` : singleLine;
}

/**
 * @param {string} isoDate - e.g. "2026-12-22T21:21:03.000Z"
 * @returns {string} local date and time, e.g. "Dec 23, 2026, 2:21 AM"
 */
export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}
