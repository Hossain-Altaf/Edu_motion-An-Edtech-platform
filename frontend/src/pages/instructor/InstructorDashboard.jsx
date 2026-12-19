import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import Stars from '../../components/Stars';

export default function InstructorDashboard() {
  const { data, loading, error } = useFetch('/courses/instructor/stats');
  if (loading) return <Loader />;
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <>
      <h1 style={{ fontSize: '2.2rem' }}>Instructor overview</h1>
      <div className="stats">
        <div className="stat"><b>{data.totalCourses}</b><span className="muted">Courses</span></div>
        <div className="stat"><b>{data.published}</b><span className="muted">Published</span></div>
        <div className="stat"><b>{data.totalStudents}</b><span className="muted">Enrolled students</span></div>
        <div className="stat"><b>{data.avgRating || '–'}</b><span className="muted">Average rating</span></div>
      </div>
      <h2>Course performance</h2>
      {data.perCourse.length === 0 ? <div className="empty">You have no courses yet. <Link to="/instructor/courses/new">Create your first course</Link></div> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Course</th><th>Status</th><th>Students</th><th>Rating</th></tr></thead>
          <tbody>{data.perCourse.map((c) => (
            <tr key={c._id}><td><Link to={`/instructor/courses/${c._id}`}>{c.title}</Link></td><td><StatusBadge status={c.status} /></td><td>{c.enrollmentCount}</td><td><Stars value={c.ratingAvg} count={c.ratingCount} /></td></tr>
          ))}</tbody></table></div>
      )}
    </>
  );
}
