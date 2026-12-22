// Only renders its children for a logged-in user; otherwise redirects to /login.
import PropTypes from 'prop-types';
import { Navigate, useLocation } from 'react-router-dom';
import useAuth from '../context/useAuth';
import Spinner from './Spinner';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner text="Checking your session..." />;
  if (!user) {
    // Remember where the user wanted to go, so login can send them back there.
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
};
