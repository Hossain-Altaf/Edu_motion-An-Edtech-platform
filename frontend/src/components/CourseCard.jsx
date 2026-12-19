import { Link } from 'react-router-dom';
import Stars from './Stars';
import { formatPrice, gradientFor } from '../utils/format';

export default function CourseCard({ course }) {
  const bg = course.thumbnail ? `url(${course.thumbnail})` : gradientFor(course.title);
  return (
    <Link to={`/courses/${course._id}`} className="course-card">
      <div className="thumb" style={{ backgroundImage: bg }}>{!course.thumbnail && course.category}</div>
      <div className="body">
        <h3>{course.title}</h3>
        <span className="muted small">{course.instructor?.name}</span>
        <Stars value={course.ratingAvg} count={course.ratingCount} />
        <div className="row between" style={{ marginTop: 'auto' }}>
          <span className="price">{formatPrice(course.price)}</span>
          <span className="badge">{course.difficulty}</span>
        </div>
      </div>
    </Link>
  );
}
