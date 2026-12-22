// The notes area of the dashboard: shows loading, error, empty or the grid of notes.
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import NoteCard from './NoteCard';
import Spinner from './Spinner';
import Alert from './Alert';

export default function NotesList({ notes, loading, loadError, onRetry, onDelete }) {
  if (loading) return <Spinner text="Loading your notes..." />;

  if (loadError) {
    return (
      <div className="state-box">
        <Alert message={loadError} />
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (notes.length === 0) {
    return (
      <div className="state-box">
        <h2>No notes yet</h2>
        <p className="muted">Create your first note to get started.</p>
        <Link to="/notes/new" className="btn btn-primary">
          + New Note
        </Link>
      </div>
    );
  }

  return (
    <div className="notes-grid">
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} onDelete={onDelete} />
      ))}
    </div>
  );
}

NotesList.propTypes = {
  notes: PropTypes.arrayOf(PropTypes.object).isRequired,
  loading: PropTypes.bool.isRequired,
  loadError: PropTypes.string.isRequired,
  onRetry: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};
