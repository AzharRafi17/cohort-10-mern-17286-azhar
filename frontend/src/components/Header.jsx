// Top bar on logged-in pages: app name, the user's name and a Log out button.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../context/useAuth';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await logout(); // never throws: logout always clears the local session
    navigate('/login', { replace: true });
  }

  return (
    <header className="app-header">
      <Link to="/" className="brand">
        Notes App
      </Link>
      <div className="header-user">
        <span className="muted">{user?.name}</span>
        <button type="button" className="btn btn-secondary" onClick={handleLogout} disabled={loggingOut}>
          {loggingOut ? 'Logging out...' : 'Log out'}
        </button>
      </div>
    </header>
  );
}
