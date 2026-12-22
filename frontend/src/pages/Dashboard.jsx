// Dashboard: the first page after logging in.
import Header from '../components/Header';
import useAuth from '../context/useAuth';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <>
      <Header />
      <main className="container">
        <h1>Welcome, {user.name}</h1>
        <p className="muted">You are logged in as {user.email}.</p>
      </main>
    </>
  );
}
