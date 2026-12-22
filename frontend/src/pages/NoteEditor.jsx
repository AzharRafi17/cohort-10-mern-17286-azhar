// Note Editor: title + rich text editor, used for both creating (/notes/new)
// and editing (/notes/:id/edit). Save or Cancel returns to the dashboard.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import Header from '../components/Header';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';
import * as notesApi from '../api/notesApi';
import getErrorMessage from '../api/getErrorMessage';

const MAX_TITLE_LENGTH = 200;

// Toolbar buttons; the backend sanitizer allows exactly these formats.
const EDITOR_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['blockquote', 'code-block', 'link'],
    ['clean'],
  ],
};

function validateTitle(title) {
  if (!title.trim()) return 'Title is required';
  if (title.trim().length > MAX_TITLE_LENGTH) return `Title must be at most ${MAX_TITLE_LENGTH} characters`;
  return '';
}

export default function NoteEditor() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [titleError, setTitleError] = useState('');
  const [apiError, setApiError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  // When editing, load the existing note once.
  useEffect(() => {
    if (!isEditing) return undefined;
    let active = true; // ignore the answer if the page was left before it arrived
    notesApi
      .getNote(id)
      .then((note) => {
        if (!active) return;
        setTitle(note.title);
        setContent(note.content || '');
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
  }, [id, isEditing]);

  function handleTitleChange(event) {
    setTitle(event.target.value);
    setTitleError(''); // hide the old message while the user types
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setApiError('');

    const error = validateTitle(title);
    setTitleError(error);
    if (error) return;

    setSaving(true);
    try {
      const note = { title: title.trim(), content };
      if (isEditing) await notesApi.updateNote(id, note);
      else await notesApi.createNote(note);
      navigate('/');
    } catch (saveError) {
      setApiError(getErrorMessage(saveError));
      setSaving(false);
    }
  }

  return (
    <>
      <Header />
      <main className="container editor-page">
        <h1>{isEditing ? 'Edit note' : 'New note'}</h1>
        {loading && <Spinner text="Loading note..." />}
        {!loading && loadError && (
          <div className="state-box">
            <Alert message={loadError} />
            <Link to="/" className="btn btn-secondary">
              Back to notes
            </Link>
          </div>
        )}
        {!loading && !loadError && (
          <form onSubmit={handleSubmit} noValidate className="editor-form">
            <Alert message={apiError} />
            <div className="form-field">
              <label htmlFor="title">Title</label>
              <input
                id="title"
                name="title"
                type="text"
                value={title}
                onChange={handleTitleChange}
                maxLength={MAX_TITLE_LENGTH}
                placeholder="Note title"
                aria-invalid={Boolean(titleError)}
                aria-describedby={titleError ? 'title-error' : undefined}
              />
              {titleError && (
                <p id="title-error" className="field-error">
                  {titleError}
                </p>
              )}
            </div>
            <div className="form-field">
              <span className="field-label" id="content-label">
                Content
              </span>
              <ReactQuill
                theme="snow"
                value={content}
                onChange={setContent}
                modules={EDITOR_MODULES}
                placeholder="Write your note..."
                aria-labelledby="content-label"
              />
            </div>
            <div className="editor-actions">
              <Link to="/" className="btn btn-secondary">
                Cancel
              </Link>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        )}
      </main>
    </>
  );
}
