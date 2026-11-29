import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../shared/hooks/useAuth.js';
export default function LoginPage() {
  const { session, signIn, demo } = useAuth();
  const [email,setEmail] = useState(''); const [password,setPassword] = useState('');
  const [error,setError] = useState(''); const [busy,setBusy] = useState(false);
  const navigate = useNavigate();
  if (session) return <Navigate to="/dashboard" replace />;
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    const { error: authError } = await signIn(email.trim(), password);
    setBusy(false);
    if (authError) setError(authError.message); else navigate('/dashboard');
  }
  return <div className="login-page"><Link className="back-button" to="/">← Back to home</Link><form className="login-card" onSubmit={submit}>
    <span className="brand-mark">S&R</span><p className="eyebrow">INVITATION STUDIO</p><h1>Welcome back</h1>
    <p className="muted">Sign in to manage your wedding invitation.</p>
    {demo ? <div className="notice">Supabase is not configured yet. Dashboard preview is available in demo mode.</div> : <>
      <label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
      <label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} /></label>
      {error && <p className="error-text">{error}</p>}
      <button className="button button-dark full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </>}
    {demo && <Link className="button button-dark full" to="/dashboard">Continue in demo mode</Link>}
  </form></div>;
}
