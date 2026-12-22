// Loading indicator with screen-reader text.
import PropTypes from 'prop-types';

export default function Spinner({ text = 'Loading...' }) {
  return (
    <div className="spinner-wrap" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}

Spinner.propTypes = {
  text: PropTypes.string,
};
