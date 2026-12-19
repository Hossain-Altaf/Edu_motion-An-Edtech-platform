import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';

export default function AdminDashboard() {
  const { data, loading, error } = useFetch('/admin/stats');
  if (loading) return <Loader />;
  if (error) return <div className="alert alert-error">{error}</div>;
  return (
    <>
      <h1 style={{ fontSize: '2.2rem' }}>Platform overview</h1>
      <div className="stats">
        <div className="stat"><b>{data.students}</b><span className="muted">Students</span></div>
        <div className="stat"><b>{data.instructors}</b><span className="muted">Instructors</span></div>
        <div className="stat"><b>{data.publishedCourses}</b><span className="muted">Published courses</span></div>
        <div className="stat"><b>{data.enrollments}</b><span className="muted">Enrollments</span></div>
        <div className="stat" style={data.pendingCourses ? { borderColor: 'var(--mark)', borderWidth: 2 } : {}}><b>{data.pendingCourses}</b><span className="muted">Awaiting review</span></div>
      </div>
      {data.pendingCourses > 0 && <div className="alert alert-ok"><Link to="/admin/courses">Review {data.pendingCourses} pending course{data.pendingCourses > 1 && 's'}</Link></div>}
      <h2>Latest courses</h2>
      <div className="table-wrap"><table><thead><tr><th>Course</th><th>Instructor</th><th>Status</th></tr></thead><tbody>
        {data.recentCourses.map((c) => <tr key={c._id}><td>{c.title}</td><td>{c.instructor?.name}</td><td><StatusBadge status={c.status} /></td></tr>)}
      </tbody></table></div>
    </>
  );
}
