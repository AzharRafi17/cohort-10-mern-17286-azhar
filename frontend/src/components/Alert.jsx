// Shows an error message (for example from the API). Renders nothing when empty.
import PropTypes from 'prop-types';

export default function Alert({ message = '' }) {
  if (!message) return null;
  return (
    <div className="alert" role="alert">
      {message}
    </div>
  );
}

Alert.propTypes = {
  message: PropTypes.string,
};
