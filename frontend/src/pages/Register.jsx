import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api/axios';
import { dashboardPath } from '../utils/format';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const on = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const user = await register(form);
      navigate(dashboardPath(user.role), { replace: true });
    } catch (err) { setError(errMsg(err)); setBusy(false); }
  };

  return (
    <div className="container page">
      <form className="card auth-box" onSubmit={submit}>
        <h2>Create your account</h2>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="field"><label htmlFor="name">Full name</label><input id="name" className="input" required value={form.name} onChange={on('name')} /></div>
        <div className="field"><label htmlFor="email">Email</label><input id="email" type="email" className="input" required value={form.email} onChange={on('email')} /></div>
        <div className="field"><label htmlFor="pw">Password (6+ characters)</label><input id="pw" type="password" minLength={6} className="input" required value={form.password} onChange={on('password')} /></div>
        <div className="field"><label htmlFor="role">I want to</label>
          <select id="role" value={form.role} onChange={on('role')}><option value="student">Learn (student)</option><option value="instructor">Teach (instructor)</option></select></div>
        <button className="btn btn-block" disabled={busy}>{busy ? 'Creating account…' : 'Sign up'}</button>
        <p className="muted small" style={{ marginTop: '1rem' }}>Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
