// Sign Up page. On success the user is sent to the login page with a success message.
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import FormField from '../components/FormField';
import Alert from '../components/Alert';
import useAuth from '../context/useAuth';
import useForm from '../hooks/useForm';
import { MIN_PASSWORD_LENGTH, validateSignup } from '../utils/validation';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const { values, errors, apiError, submitting, handleChange, handleSubmit } = useForm(
    { name: '', email: '', password: '' },
    validateSignup,
    async (details) => {
      await signup(details);
      navigate('/login', { state: { successMessage: 'Account created. Please log in.' } });
    },
  );

  return (
    <AuthLayout
      title="Create an account"
      subtitle="Sign up to start writing private notes."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        <Alert message={apiError} />
        <FormField
          id="name"
          label="Name"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          autoComplete="name"
          placeholder="Your full name"
        />
        <FormField
          id="email"
          label="Email"
          type="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
          placeholder="you@example.com"
        />
        <FormField
          id="password"
          label="Password"
          type="password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="new-password"
          placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
        />
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Sign up'}
        </button>
      </form>
    </AuthLayout>
  );
}
