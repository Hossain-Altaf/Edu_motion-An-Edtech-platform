import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import useFetch from '../../hooks/useFetch';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import CourseForm from './CourseForm';
import CurriculumBuilder from './CurriculumBuilder';
import QuizBuilder from './QuizBuilder';
import CourseStudents from './CourseStudents';

const TABS = ['Details', 'Curriculum', 'Quizzes', 'Students'];

// /instructor/courses/new creates a course; /instructor/courses/:id edits it.
export default function CourseWorkspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState('Details');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const isNew = id === 'new';
  const { data, loading, error, reload } = useFetch(isNew ? null : `/courses/${id}`);

  if (isNew) {
    return (<><h1 style={{ fontSize: '2.2rem' }}>Create a course</h1><p className="muted">Fill in the basics first. You will add modules, lessons and quizzes next.</p>
      <CourseForm onSaved={(c) => navigate(`/instructor/courses/${c._id}`)} /></>);
  }
  if (loading) return <Loader />;
  if (error) return <div className="alert alert-error">{error}</div>;
  const { course, curriculum } = data;

  const submit = async () => {
    try { await api.put(`/courses/${id}/submit`, {}); setMsg({ type: 'ok', text: 'Submitted. An admin will review your course.' }); reload(); }
    catch (e) { setMsg({ type: 'error', text: errMsg(e) }); }
  };

  return (
    <>
      <div className="row between">
        <div><h1 style={{ fontSize: '2rem', marginBottom: '.3rem' }}>{course.title}</h1><StatusBadge status={course.status} /></div>
        <div className="row">
          <Link className="btn btn-ghost btn-sm" to={`/courses/${id}`}>View public page</Link>
          {['draft', 'rejected'].includes(course.status) && <button className="btn btn-sm" onClick={submit}>Submit for review</button>}
        </div>
      </div>
      {course.status === 'pending' && <div className="alert alert-ok" style={{ marginTop: '1rem' }}>Waiting for admin approval.</div>}
      {course.status === 'rejected' && <div className="alert alert-error" style={{ marginTop: '1rem' }}>This course was rejected. Update it and submit again.</div>}
      {msg.text && <div className={`alert alert-${msg.type}`} style={{ marginTop: '1rem' }}>{msg.text}</div>}
      <div className="tabs" style={{ marginTop: '1.2rem' }}>{TABS.map((t) => <button key={t} className={`tab ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)}>{t}</button>)}</div>
      {tab === 'Details' && <CourseForm course={course} onSaved={reload} />}
      {tab === 'Curriculum' && <CurriculumBuilder courseId={id} curriculum={curriculum} reload={reload} />}
      {tab === 'Quizzes' && <QuizBuilder courseId={id} />}
      {tab === 'Students' && <CourseStudents courseId={id} />}
    </>
  );
}
