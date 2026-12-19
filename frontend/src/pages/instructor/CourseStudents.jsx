import useFetch from '../../hooks/useFetch';
import ProgressBar from '../../components/ProgressBar';

export default function CourseStudents({ courseId }) {
  const { data, loading } = useFetch(`/enrollments/course/${courseId}`);
  if (loading) return <p className="muted">Loading…</p>;
  if (!data.students.length) return <div className="empty">No students have enrolled yet.</div>;
  return (
    <div className="table-wrap"><table>
      <thead><tr><th>Student</th><th>Enrolled</th><th>Progress</th></tr></thead>
      <tbody>{data.students.map((s) => (
        <tr key={s.student._id}><td><b>{s.student.name}</b><br /><span className="muted small">{s.student.email}</span></td><td>{new Date(s.enrolledAt).toLocaleDateString()}</td><td style={{ minWidth: 170 }}><ProgressBar percent={s.percent} /><span className="small muted">{s.percent}%</span></td></tr>
      ))}</tbody></table></div>
  );
}
