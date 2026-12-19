import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useFetch from '../../hooks/useFetch';
import Loader from '../../components/Loader';
import ProgressBar from '../../components/ProgressBar';
import CourseCard from '../../components/CourseCard';

export default function StudentDashboard() {
  const { user } = useAuth();
  const { data, loading } = useFetch('/enrollments/me');
  const { data: rec } = useFetch('/courses', { sort: 'rating', limit: 8 });
  if (loading) return <Loader />;

  const list = data?.enrollments || [];
  const enrolledIds = new Set(list.map((e) => e.course._id));
  const recent = [...list].sort((a, b) => new Date(b.lastAccessed) - new Date(a.lastAccessed));
  const lessonsDone = list.reduce((n, e) => n + e.completedLessons, 0);
  const finished = list.filter((e) => e.percent === 100).length;
  const recommended = (rec?.courses || []).filter((c) => !enrolledIds.has(c._id)).slice(0, 3);
  const next = recent.find((e) => e.percent < 100);

  return (
    <div className="container page">
      <h1 style={{ fontSize: '2.2rem' }}>Hi {user.name.split(' ')[0]}, welcome back</h1>
      <div className="stats">
        <div className="stat"><b>{list.length}</b><span className="muted">Enrolled courses</span></div>
        <div className="stat"><b>{lessonsDone}</b><span className="muted">Lessons completed</span></div>
        <div className="stat"><b>{list.length - finished}</b><span className="muted">In progress</span></div>
        <div className="stat"><b>{finished}</b><span className="muted">Courses finished</span></div>
      </div>

      {next && (
        <div className="card row between" style={{ marginBottom: '1.6rem', borderLeft: '5px solid var(--mark)' }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <span className="muted small">Pick up where you left off</span>
            <h3 style={{ margin: '.2rem 0 .6rem' }}>{next.course.title}</h3>
            <ProgressBar percent={next.percent} />
          </div>
          <Link className="btn" to={`/learn/${next.course._id}`}>Continue</Link>
        </div>
      )}

      <h2>Your courses</h2>
      {list.length === 0 ? <div className="empty">Nothing here yet. <Link to="/courses">Find your first course</Link></div> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Course</th><th>Progress</th><th>Lessons</th><th /></tr></thead>
          <tbody>{recent.map((e) => (
            <tr key={e.course._id}>
              <td><b>{e.course.title}</b><br /><span className="muted small">{e.course.instructor?.name}</span></td>
              <td style={{ minWidth: 160 }}><ProgressBar percent={e.percent} /><span className="small muted">{e.percent}%</span></td>
              <td>{e.completedLessons}/{e.totalLessons}</td>
              <td><Link className="btn btn-sm" to={`/learn/${e.course._id}`}>Open</Link></td>
            </tr>))}
          </tbody></table></div>
      )}

      {recommended.length > 0 && (<><h2 style={{ marginTop: '2.4rem' }}>Recommended for you</h2><div className="grid">{recommended.map((c) => <CourseCard key={c._id} course={c} />)}</div></>)}
    </div>
  );
}
