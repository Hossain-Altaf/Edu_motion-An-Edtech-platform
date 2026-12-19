import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import useFetch from '../../hooks/useFetch';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import { formatPrice } from '../../utils/format';

export default function ManageCourses() {
  const { data, loading, reload } = useFetch('/courses/instructor/mine');
  const [err, setErr] = useState('');

  const remove = async (c) => {
    if (!window.confirm(`Delete "${c.title}" and all its lessons, quizzes and enrollments?`)) return;
    try { await api.delete(`/courses/${c._id}`); reload(); } catch (e) { setErr(errMsg(e)); }
  };
  if (loading) return <Loader />;

  return (
    <>
      <div className="row between"><h1 style={{ fontSize: '2.2rem' }}>My courses</h1><Link className="btn" to="/instructor/courses/new">Create course</Link></div>
      {err && <div className="alert alert-error">{err}</div>}
      {data.courses.length === 0 ? <div className="empty">No courses yet.</div> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Title</th><th>Price</th><th>Status</th><th>Students</th><th /></tr></thead>
          <tbody>{data.courses.map((c) => (
            <tr key={c._id}><td><b>{c.title}</b></td><td>{formatPrice(c.price)}</td><td><StatusBadge status={c.status} /></td><td>{c.enrollmentCount}</td>
              <td className="row"><Link className="btn btn-sm btn-ghost" to={`/instructor/courses/${c._id}`}>Manage</Link><button className="btn btn-sm btn-danger" onClick={() => remove(c)}>Delete</button></td></tr>
          ))}</tbody></table></div>
      )}
    </>
  );
}
