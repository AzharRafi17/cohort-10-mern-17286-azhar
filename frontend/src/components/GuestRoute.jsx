// For Log In / Sign Up: a user who is already logged in goes straight to the dashboard.
import PropTypes from 'prop-types';
import { Navigate } from 'react-router-dom';
import useAuth from '../context/useAuth';
import Spinner from './Spinner';

export default function GuestRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <Spinner text="Checking your session..." />;
  if (user) return <Navigate to="/" replace />;
  return children;
}

GuestRoute.propTypes = {
  children: PropTypes.node.isRequired,
};
