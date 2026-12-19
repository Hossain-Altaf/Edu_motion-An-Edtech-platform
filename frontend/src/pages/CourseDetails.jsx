import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import Loader from '../components/Loader';
import Stars from '../components/Stars';
import StatusBadge from '../components/StatusBadge';
import { formatPrice, gradientFor, minutes } from '../utils/format';

export default function CourseDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch(`/courses/${id}`);
  const { data: rev, reload: reloadReviews } = useFetch(`/courses/${id}/reviews`);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState({ rating: 5, comment: '' });

  if (loading) return <Loader />;
  if (error) return <div className="container page"><div className="alert alert-error">{error}</div></div>;
  const { course, curriculum, enrolled, isOwner } = data;
  const lessonTotal = curriculum.reduce((n, s) => n + s.lessons.length, 0);
  const totalMin = curriculum.reduce((n, s) => n + s.lessons.reduce((m, l) => m + (l.duration || 0), 0), 0);

  const enroll = async () => {
    if (!user) return navigate('/login', { state: { from: `/courses/${id}` } });
    setBusy(true); setMsg('');
    try {
      await api.post('/enrollments', { courseId: id });
      navigate(`/learn/${id}`);
    } catch (e) { setMsg(errMsg(e)); setBusy(false); }
  };

  const sendReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/courses/${id}/reviews`, review);
      setReview({ rating: 5, comment: '' });
      reload(); reloadReviews();
    } catch (err) { setMsg(errMsg(err)); }
  };

  return (
    <div className="container page">
      <div className="details">
        <div>
          <div className="row"><span className="badge">{course.category}</span><span className="badge">{course.difficulty}</span>{course.status !== 'published' && <StatusBadge status={course.status} />}</div>
          <h1 style={{ fontSize: '2.4rem', marginTop: '.6rem' }}>{course.title}</h1>
          <p className="muted" style={{ whiteSpace: 'pre-line' }}>{course.description}</p>
          <div className="row"><Stars value={course.ratingAvg} count={course.ratingCount} /><span className="muted small">{course.enrollmentCount} students · taught by {course.instructor.name}</span></div>

          {course.prerequisites?.length > 0 && (<><h3 style={{ marginTop: '2rem' }}>Before you start</h3><ul className="muted">{course.prerequisites.map((p) => <li key={p}>{p}</li>)}</ul></>)}

          <h2 style={{ marginTop: '2rem' }}>Curriculum</h2>
          <p className="muted small">{curriculum.length} modules · {lessonTotal} lessons · {minutes(totalMin)}</p>
          {curriculum.length === 0 && <div className="empty">The instructor has not added lessons yet.</div>}
          {curriculum.map((s) => (
            <div className="curr-sec" key={s._id}>
              <div className="head"><span>{s.title}</span><span className="muted small">{s.lessons.length} lessons</span></div>
              {s.lessons.map((l) => (
                <div className="curr-les" key={l._id}>
                  <span>{l.title} {l.isPreview && <span className="badge">Free preview</span>}</span>
                  <span className="muted small">{minutes(l.duration)}</span>
                </div>
              ))}
            </div>
          ))}

          <h2 style={{ marginTop: '2.2rem' }}>Reviews</h2>
          {enrolled && (
            <form className="card" onSubmit={sendReview} style={{ marginBottom: '1.2rem' }}>
              <div className="form-grid">
                <div><label htmlFor="rt">Your rating</label>
                  <select id="rt" value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}>
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 && 's'}</option>)}
                  </select></div>
              </div>
              <div className="field" style={{ marginTop: '1rem' }}><label htmlFor="cm">Comment</label><textarea id="cm" value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} placeholder="What did you think of this course?" /></div>
              <button className="btn">Post review</button>
            </form>
          )}
          {rev?.reviews.length === 0 && <p className="muted">No reviews yet.</p>}
          {rev?.reviews.map((r) => (
            <div className="card" key={r._id} style={{ marginBottom: '.8rem' }}>
              <div className="row between"><b>{r.student?.name || 'Student'}</b><Stars value={r.rating} /></div>
              {r.comment && <p className="muted" style={{ margin: '.4rem 0 0' }}>{r.comment}</p>}
            </div>
          ))}
        </div>

        <aside className="card buy">
          <div className="thumb" style={{ borderRadius: 10, marginBottom: '1rem', backgroundImage: course.thumbnail ? `url(${course.thumbnail})` : gradientFor(course.title) }} />
          <div className="price" style={{ fontSize: '1.8rem', marginBottom: '.8rem' }}>{formatPrice(course.price)}</div>
          {msg && <div className="alert alert-error">{msg}</div>}
          {enrolled || isOwner ? (
            <Link className="btn btn-block" to={`/learn/${id}`}>{enrolled ? 'Continue learning' : 'Preview course'}</Link>
          ) : (
            <button className="btn btn-block" onClick={enroll} disabled={busy || course.status !== 'published'}>{busy ? 'Enrolling…' : course.price ? 'Enroll now' : 'Enroll for free'}</button>
          )}
          <ul className="muted small" style={{ paddingLeft: '1.1rem', marginBottom: 0 }}>
            <li>{lessonTotal} video lessons</li><li>Track progress lesson by lesson</li><li>Quizzes with instant results</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
