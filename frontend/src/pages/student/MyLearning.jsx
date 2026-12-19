import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import Loader from '../../components/Loader';
import ProgressBar from '../../components/ProgressBar';
import { gradientFor } from '../../utils/format';

export default function MyLearning() {
  const { data, loading, error } = useFetch('/enrollments/me');
  if (loading) return <Loader />;

  return (
    <div className="container page">
      <h1 style={{ fontSize: '2.2rem' }}>My learning</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {data?.enrollments.length === 0 ? (
        <div className="empty">You have not enrolled in any course yet. <Link to="/courses">Browse courses</Link></div>
      ) : (
        <div className="grid">
          {data?.enrollments.map((e) => (
            <div className="course-card" key={e.course._id}>
              <div className="thumb" style={{ backgroundImage: e.course.thumbnail ? `url(${e.course.thumbnail})` : gradientFor(e.course.title) }} />
              <div className="body">
                <h3>{e.course.title}</h3>
                <span className="muted small">{e.completedLessons} of {e.totalLessons} lessons · {e.percent}%</span>
                <ProgressBar percent={e.percent} />
                <Link className="btn btn-sm" style={{ marginTop: '.6rem' }} to={`/learn/${e.course._id}`}>{e.percent === 100 ? 'Review course' : e.percent ? 'Continue' : 'Start course'}</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
