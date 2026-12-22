// Dashboard: profile info, "New Note" button and the user's notes,
// with loading, empty and error states.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import ProfileCard from '../components/ProfileCard';
import NotesList from '../components/NotesList';
import Alert from '../components/Alert';
import useAuth from '../context/useAuth';
import * as notesApi from '../api/notesApi';
import getErrorMessage from '../api/getErrorMessage';

export default function Dashboard() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');

  // Changing reloadKey (the "Try again" button) runs the effect again.
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true; // ignore the answer if the page was left before it arrived
    notesApi
      .listNotes()
      .then((data) => {
        if (active) setNotes(data);
      })
      .catch((error) => {
        if (active) setLoadError(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  function handleRetry() {
    setLoading(true);
    setLoadError('');
    setReloadKey((key) => key + 1);
  }

  /** @returns {Promise<boolean>} true when the note was deleted */
  async function handleDelete(noteId) {
    setActionError('');
    try {
      await notesApi.deleteNote(noteId);
      setNotes((current) => current.filter((note) => note.id !== noteId));
      return true;
    } catch (error) {
      setActionError(getErrorMessage(error));
      return false;
    }
  }

  return (
    <>
      <Header />
      <main className="container">
        <ProfileCard user={user} noteCount={notes.length} />
        <div className="section-header">
          <h1>My Notes</h1>
          <Link to="/notes/new" className="btn btn-primary">
            + New Note
          </Link>
        </div>
        <Alert message={actionError} />
        <NotesList
          notes={notes}
          loading={loading}
          loadError={loadError}
          onRetry={handleRetry}
          onDelete={handleDelete}
        />
      </main>
    </>
  );
}
