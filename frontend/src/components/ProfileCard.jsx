// Shows the logged-in user's profile: initial, name, email and join date.
import PropTypes from 'prop-types';
import { formatDate } from '../utils/notes';

export default function ProfileCard({ user, noteCount }) {
  return (
    <section className="profile-card" aria-label="Your profile">
      <div className="avatar" aria-hidden="true">
        {user.name.charAt(0).toUpperCase()}
      </div>
      <div>
        <h2 className="profile-name">{user.name}</h2>
        <p className="muted">{user.email}</p>
        <p className="muted small">
          {user.createdAt && <>Member since {formatDate(user.createdAt)} · </>}
          {noteCount} {noteCount === 1 ? 'note' : 'notes'}
        </p>
      </div>
    </section>
  );
}

ProfileCard.propTypes = {
  user: PropTypes.shape({
    name: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    createdAt: PropTypes.string,
  }).isRequired,
  noteCount: PropTypes.number.isRequired,
};
