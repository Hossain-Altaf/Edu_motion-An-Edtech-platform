import { useState } from 'react';
import api, { errMsg } from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, bio: user.bio || '', profileImage: user.profileImage || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });

  const flash = (type, text) => setMsg({ type, text });

  const saveProfile = async (e) => {
    e.preventDefault();
    try { const { data } = await api.put('/auth/profile', form); setUser(data.user); flash('ok', 'Profile saved'); }
    catch (err) { flash('error', errMsg(err)); }
  };
  const savePassword = async (e) => {
    e.preventDefault();
    try { await api.put('/auth/password', pw); setPw({ currentPassword: '', newPassword: '' }); flash('ok', 'Password updated'); }
    catch (err) { flash('error', errMsg(err)); }
  };

  return (
    <div className="container page" style={{ maxWidth: 720 }}>
      <h1 style={{ fontSize: '2.2rem' }}>Account settings</h1>
      <p className="muted">{user.email} · {user.role}</p>
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
      <form className="card stack" onSubmit={saveProfile}>
        <h3>Profile</h3>
        <div><label htmlFor="n">Name</label><input id="n" className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label htmlFor="pi">Profile picture URL</label><input id="pi" className="input" value={form.profileImage} onChange={(e) => setForm({ ...form, profileImage: e.target.value })} /></div>
        <div><label htmlFor="b">Bio</label><textarea id="b" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></div>
        <button className="btn">Save profile</button>
      </form>
      <form className="card stack" onSubmit={savePassword} style={{ marginTop: '1.4rem' }}>
        <h3>Change password</h3>
        <div><label htmlFor="cp">Current password</label><input id="cp" type="password" className="input" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
        <div><label htmlFor="np">New password</label><input id="np" type="password" minLength={6} className="input" required value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></div>
        <button className="btn">Update password</button>
      </form>
    </div>
  );
}
