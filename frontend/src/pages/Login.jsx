import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api/axios';
import { dashboardPath } from '../utils/format';

// <Login /> is the normal login. <Login admin /> is the admin-only login at /admin/login.
export default function Login({ admin = false }) {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const user = await login(form.email, form.password);
      if (admin && user.role !== 'admin') {
        logout();
        setError('This account is not an admin account.');
        return setBusy(false);
      }
      navigate(location.state?.from || dashboardPath(user.role), { replace: true });
    } catch (err) { setError(errMsg(err)); setBusy(false); }
  };

  return (
    <div className="container page">
      <form className="card auth-box" onSubmit={submit}>
        <h2>{admin ? 'Admin login' : 'Log in'}</h2>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="field"><label htmlFor="email">Email</label><input id="email" type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div className="field"><label htmlFor="pw">Password</label><input id="pw" type="password" className="input" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
        <button className="btn btn-block" disabled={busy}>{busy ? 'Logging in…' : admin ? 'Log in as admin' : 'Log in'}</button>
        <p className="muted small" style={{ marginTop: '1rem' }}>
          {admin ? <Link to="/login">Student or instructor login</Link> : <>New here? <Link to="/register">Create an account</Link> · <Link to="/admin/login">Admin login</Link></>}
        </p>
      </form>
    </div>
  );
}
