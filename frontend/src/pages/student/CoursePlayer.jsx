import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import useFetch from '../../hooks/useFetch';
import Loader from '../../components/Loader';
import ProgressBar from '../../components/ProgressBar';
import VideoPlayer from '../../components/VideoPlayer';
import { minutes } from '../../utils/format';

export default function CoursePlayer() {
  const { courseId } = useParams();
  const [sp, setSp] = useSearchParams();
  const { data, loading, error } = useFetch(`/learn/${courseId}`);
  const [done, setDone] = useState([]);
  const [percent, setPercent] = useState(0);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (data) { setDone(data.progress.completedLessons.map(String)); setPercent(data.progress.percent); }
  }, [data]);

  const lessons = useMemo(() => (data ? data.curriculum.flatMap((s) => s.lessons) : []), [data]);
  if (loading) return <Loader />;
  if (error) return <div className="container page"><div className="alert alert-error">{error}</div><Link to="/courses">Back to courses</Link></div>;
  if (!lessons.length) return <div className="container page"><div className="empty">This course has no lessons yet.</div></div>;

  const resumeId = data.progress.lastWatchedLesson && String(data.progress.lastWatchedLesson);
  const wanted = sp.get('lesson') || resumeId || lessons.find((l) => !done.includes(String(l._id)))?._id;
  const lesson = lessons.find((l) => String(l._id) === String(wanted)) || lessons[0];
  const idx = lessons.findIndex((l) => l._id === lesson._id);
  const isDone = done.includes(String(lesson._id));
  const startAt = String(lesson._id) === resumeId ? data.progress.lastPosition : 0;

  const setCompleted = async (completed) => {
    try {
      const { data: res } = await api.put(`/learn/${courseId}/lessons/${lesson._id}/complete`, { completed });
      setDone(res.completedLessons.map(String)); setPercent(res.percent); setMsg('');
    } catch (e) { setMsg(errMsg(e)); }
  };
  const saveTick = (position) => api.put(`/learn/${courseId}/last-watched`, { lessonId: lesson._id, position }).catch(() => {});
  const go = (l) => setSp({ lesson: l._id });

  return (
    <div className="container page">
      <div className="row between" style={{ marginBottom: '1rem' }}>
        <div><Link to="/my-learning" className="small">← My learning</Link><h2 style={{ margin: '.2rem 0 0' }}>{data.course.title}</h2></div>
        <div style={{ width: 220 }}><span className="small muted">{percent}% complete</span><ProgressBar percent={percent} /></div>
      </div>

      <div className="player">
        <div>
          <VideoPlayer key={lesson._id} url={lesson.videoUrl} startAt={startAt} onTick={saveTick} onEnded={() => !isDone && setCompleted(true)} />
          <div className="row between" style={{ marginTop: '1rem' }}>
            <h3 style={{ margin: 0 }}>{lesson.title}</h3>
            <div className="row">
              <button className={`btn btn-sm ${isDone ? 'btn-ghost' : 'btn-ok'}`} onClick={() => setCompleted(!isDone)}>{isDone ? '✓ Completed (undo)' : 'Mark as completed'}</button>
              <button className="btn btn-ghost btn-sm" disabled={idx === 0} onClick={() => go(lessons[idx - 1])}>Previous</button>
              <button className="btn btn-sm" disabled={idx === lessons.length - 1} onClick={() => go(lessons[idx + 1])}>Next lesson</button>
            </div>
          </div>
          {msg && <div className="alert alert-error" style={{ marginTop: '1rem' }}>{msg}</div>}
          {lesson.resources?.length > 0 && (
            <div className="card" style={{ marginTop: '1.2rem' }}>
              <h3>Downloadable resources</h3>
              <ul style={{ margin: 0 }}>{lesson.resources.map((r, i) => <li key={i}><a href={r.url} target="_blank" rel="noreferrer">{r.title || r.url}</a></li>)}</ul>
            </div>
          )}
        </div>

        <aside className="syllabus">
          {data.curriculum.map((s) => (
            <div key={s._id}>
              <div className="sec">{s.title}</div>
              {s.lessons.map((l) => (
                <button key={l._id} className={`les ${l._id === lesson._id ? 'on' : ''}`} onClick={() => go(l)}>
                  <span className={`tick ${done.includes(String(l._id)) ? 'done' : ''}`}>✓</span>
                  <span style={{ flex: 1 }}>{l.title}</span><span className="muted small">{minutes(l.duration)}</span>
                </button>
              ))}
            </div>
          ))}
          {data.quizzes.length > 0 && <div className="sec">Quizzes</div>}
          {data.quizzes.map((q) => (
            <Link key={q._id} className="quiz" to={`/quiz/${q._id}`}>
              <span>{q.title} <span className="muted small">({q.questionCount} questions)</span></span>
              {q.best ? <span className={`badge badge-${q.best.passed ? 'passed' : 'failed'}`}>Best {q.best.percent}%</span> : <span className="badge">Take quiz</span>}
            </Link>
          ))}
        </aside>
      </div>
    </div>
  );
}
