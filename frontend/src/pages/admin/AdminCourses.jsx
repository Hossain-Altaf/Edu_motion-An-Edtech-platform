import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import useFetch from '../../hooks/useFetch';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';

export default function AdminCourses() {
  const [status, setStatus] = useState('pending');
  const { data, loading, reload } = useFetch('/admin/courses', status ? { status } : {});
  const [err, setErr] = useState('');

  const act = async (fn) => { setErr(''); try { await fn(); reload(); } catch (e) { setErr(errMsg(e)); } };

  return (
    <>
      <div className="row between"><h1 style={{ fontSize: '2.2rem' }}>Courses</h1>
        <select style={{ width: 'auto' }} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="pending">Awaiting review</option><option value="published">Published</option><option value="rejected">Rejected</option><option value="draft">Drafts</option><option value="">All</option>
        </select></div>
      {err && <div className="alert alert-error">{err}</div>}
      {loading ? <Loader /> : data.courses.length === 0 ? <div className="empty">No courses with this status.</div> : (
        <div className="table-wrap"><table><thead><tr><th>Course</th><th>Instructor</th><th>Status</th><th /></tr></thead><tbody>
          {data.courses.map((c) => (
            <tr key={c._id}>
              <td><Link to={`/courses/${c._id}`}>{c.title}</Link><br /><span className="muted small">{c.category}</span></td>
              <td>{c.instructor?.name}<br /><span className="muted small">{c.instructor?.email}</span></td>
              <td><StatusBadge status={c.status} /></td>
              <td><div className="row">
                {c.status !== 'published' && <button className="btn btn-sm btn-ok" onClick={() => act(() => api.put(`/admin/courses/${c._id}/status`, { status: 'published' }))}>Approve</button>}
                {c.status !== 'rejected' && <button className="btn btn-sm btn-ghost" onClick={() => act(() => api.put(`/admin/courses/${c._id}/status`, { status: 'rejected' }))}>Reject</button>}
                <button className="btn btn-sm btn-danger" onClick={() => window.confirm('Delete this course permanently?') && act(() => api.delete(`/admin/courses/${c._id}`))}>Delete</button>
              </div></td>
            </tr>))}
        </tbody></table></div>
      )}
    </>
  );
}
