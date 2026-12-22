// Shows an error (e.g. from the API) or a success message. Renders nothing when empty.
import PropTypes from 'prop-types';

export default function Alert({ message = '', type = 'error' }) {
  if (!message) return null;
  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      {message}
    </div>
  );
}

Alert.propTypes = {
  message: PropTypes.string,
  type: PropTypes.oneOf(['error', 'success']),
};
