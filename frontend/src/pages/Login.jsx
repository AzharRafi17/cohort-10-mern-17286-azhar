// Log In page. On success the user goes to the page they wanted, or the dashboard.
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import FormField from '../components/FormField';
import Alert from '../components/Alert';
import useAuth from '../context/useAuth';
import useForm from '../hooks/useForm';
import { validateLogin } from '../utils/validation';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';
  const successMessage = location.state?.successMessage || ''; // set by the Sign Up page

  const { values, errors, apiError, submitting, handleChange, handleSubmit } = useForm(
    { email: '', password: '' },
    validateLogin,
    async (credentials) => {
      await login(credentials);
      navigate(redirectTo, { replace: true });
    },
  );

  return (
    <AuthLayout
      title="Log in"
      subtitle="Welcome back! Log in to see your notes."
      footer={
        <>
          No account yet? <Link to="/signup">Sign up</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        {/* Hide the success note once a login attempt fails, so only one message shows. */}
        <Alert message={apiError ? '' : successMessage} type="success" />
        <Alert message={apiError} />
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
          autoComplete="current-password"
          placeholder="Your password"
        />
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </AuthLayout>
  );
}
