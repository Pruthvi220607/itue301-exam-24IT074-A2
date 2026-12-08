import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [registering, setRegistering] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to="/my-appointments" replace />;

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (registering) {
        await apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(form) });
      }
      const user = await login({ email: form.email, password: form.password });
      navigate(user.role === 'doctor' ? '/doctor' : (location.state?.from?.pathname || '/book'), { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-layout">
      <section className="auth-intro">
        <span className="intro-label">YOUR HEALTH, ON YOUR SCHEDULE</span>
        <h1>Care that fits<br />your day.</h1>
        <p>Find a specialist, choose a time and keep every appointment in one place.</p>
        <div className="intro-stat"><span className="stat-icon">✳</span><span>Thoughtful care starts with a simpler booking.</span></div>
      </section>
      <section className="panel auth-panel">
        <div className="panel-heading">
          <span className="section-kicker">{registering ? 'CREATE AN ACCOUNT' : 'WELCOME BACK'}</span>
          <h2>{registering ? 'Join MediSlot' : 'Sign in to MediSlot'}</h2>
          <p>{registering ? 'Create your patient account to book a visit.' : 'Enter your details to continue to your care.'}</p>
        </div>
        <form className="form-stack" onSubmit={submit}>
          {registering && <>
            <label>Full name<input name="name" value={form.name} onChange={update} autoComplete="name" required maxLength="100" /></label>
            <label>Phone number<input name="phone" value={form.phone} onChange={update} inputMode="numeric" pattern="\d{10}" placeholder="10 digits" required /></label>
          </>}
          <label>Email address<input name="email" type="email" value={form.email} onChange={update} autoComplete="email" required /></label>
          <label>Password<input name="password" type="password" value={form.password} onChange={update} autoComplete={registering ? 'new-password' : 'current-password'} minLength="8" required /></label>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="button button-primary button-wide" disabled={loading}>
            {loading ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p className="switch-mode">
          {registering ? 'Already registered?' : 'New to MediSlot?'}{' '}
          <button type="button" className="inline-button" onClick={() => { setError(''); setRegistering(!registering); }}>
            {registering ? 'Sign in' : 'Create a patient account'}
          </button>
        </p>
        <Link className="quiet-link" to="/book">Continue to the booking screen</Link>
      </section>
    </main>
  );
}
