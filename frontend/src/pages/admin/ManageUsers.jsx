import { useState } from 'react';
import api, { errMsg } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import useFetch from '../../hooks/useFetch';
import Loader from '../../components/Loader';

export default function ManageUsers() {
  const { user: me } = useAuth();
  const [role, setRole] = useState('');
  const [q, setQ] = useState('');
  const { data, loading, reload } = useFetch('/admin/users', { role, q });
  const [err, setErr] = useState('');

  const act = async (fn) => { setErr(''); try { await fn(); reload(); } catch (e) { setErr(errMsg(e)); } };

  return (
    <>
      <h1 style={{ fontSize: '2.2rem' }}>Users</h1>
      <div className="row" style={{ marginBottom: '1rem' }}>
        <input className="input" style={{ maxWidth: 280 }} placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search users" />
        <select style={{ width: 'auto' }} value={role} onChange={(e) => setRole(e.target.value)} aria-label="Filter by role">
          <option value="">All roles</option><option value="student">Students</option><option value="instructor">Instructors</option><option value="admin">Admins</option>
        </select>
      </div>
      {err && <div className="alert alert-error">{err}</div>}
      {loading ? <Loader /> : (
        <div className="table-wrap"><table><thead><tr><th>Name</th><th>Role</th><th>Status</th><th>Joined</th><th /></tr></thead><tbody>
          {data.users.map((u) => (
            <tr key={u._id}>
              <td><b>{u.name}</b><br /><span className="muted small">{u.email}</span></td>
              <td><span className="badge">{u.role}</span></td>
              <td><span className={`badge badge-${u.isActive ? 'published' : 'rejected'}`}>{u.isActive ? 'Active' : 'Deactivated'}</span></td>
              <td>{new Date(u.createdAt).toLocaleDateString()}</td>
              <td>{u._id !== me._id && <div className="row">
                <button className="btn btn-sm btn-ghost" onClick={() => act(() => api.put(`/admin/users/${u._id}`, { isActive: !u.isActive }))}>{u.isActive ? 'Deactivate' : 'Activate'}</button>
                <button className="btn btn-sm btn-danger" onClick={() => window.confirm(`Delete ${u.name}? Their courses are deleted too.`) && act(() => api.delete(`/admin/users/${u._id}`))}>Delete</button>
              </div>}</td>
            </tr>))}
        </tbody></table></div>
      )}
    </>
  );
}
