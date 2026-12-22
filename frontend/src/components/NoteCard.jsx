// One note on the dashboard: title, plain-text preview, last updated date, Edit and Delete.
// Delete asks for confirmation inside the card before calling onDelete.
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { formatDate, htmlToPreview } from '../utils/notes';

export default function NoteCard({ note, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const preview = htmlToPreview(note.content);

  async function handleConfirmDelete() {
    setDeleting(true);
    const deleted = await onDelete(note.id);
    // On success the card disappears; on failure let the user try again.
    if (!deleted) {
      setDeleting(false);
      setConfirming(false);
    }
  }

  return (
    <article className="note-card">
      <Link to={`/notes/${note.id}/edit`} className="note-card-body">
        <h3 className="note-title">{note.title}</h3>
        <p className="note-preview">{preview || 'No content'}</p>
      </Link>
      <footer className="note-card-footer">
        <time dateTime={note.updatedAt} className="muted">
          Updated {formatDate(note.updatedAt)}
        </time>
        {confirming ? (
          <div className="note-actions">
            <span className="muted">Delete?</span>
            <button type="button" className="btn btn-danger" onClick={handleConfirmDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Yes'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)} disabled={deleting}>
              No
            </button>
          </div>
        ) : (
          <div className="note-actions">
            <Link to={`/notes/${note.id}/edit`} className="btn btn-secondary">
              Edit
            </Link>
            <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>
              Delete
            </button>
          </div>
        )}
      </footer>
    </article>
  );
}

NoteCard.propTypes = {
  note: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    content: PropTypes.string,
    updatedAt: PropTypes.string.isRequired,
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
};
