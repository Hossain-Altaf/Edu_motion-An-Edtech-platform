import { useState } from 'react';
import api, { errMsg } from '../../api/axios';
import useFetch from '../../hooks/useFetch';

const newQuestion = () => ({ text: '', options: ['', '', '', ''], correctIndex: 0 });

function QuizEditor({ courseId, quiz, onDone }) {
  const [f, setF] = useState(quiz || { title: '', passPercentage: 60, questions: [newQuestion()] });
  const [err, setErr] = useState('');
  const setQ = (i, patch) => setF({ ...f, questions: f.questions.map((q, k) => (k === i ? { ...q, ...patch } : q)) });
  const setOpt = (i, j, v) => setQ(i, { options: f.questions[i].options.map((o, k) => (k === j ? v : o)) });

  const save = async (e) => {
    e.preventDefault();
    setErr('');
    const questions = f.questions.map((q) => ({ text: q.text, correctIndex: q.correctIndex, options: q.options.filter((o) => o.trim()) }));
    // keep correctIndex pointing at the same option after blank options are dropped
    const fixed = f.questions.map((q, i) => ({ ...questions[i], correctIndex: q.options.slice(0, q.correctIndex).filter((o) => o.trim()).length }));
    const body = { title: f.title, passPercentage: Number(f.passPercentage), questions: fixed };
    try {
      quiz ? await api.put(`/quizzes/${quiz._id}`, body) : await api.post(`/courses/${courseId}/quizzes`, body);
      onDone();
    } catch (e2) { setErr(errMsg(e2)); }
  };

  return (
    <form className="card" onSubmit={save}>
      {err && <div className="alert alert-error">{err}</div>}
      <div className="form-grid">
        <div className="field"><label>Quiz title</label><input className="input" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
        <div className="field"><label>Pass mark (%)</label><input className="input" type="number" min="0" max="100" value={f.passPercentage} onChange={(e) => setF({ ...f, passPercentage: e.target.value })} /></div>
      </div>
      {f.questions.map((q, i) => (
        <div key={i} className="card" style={{ marginBottom: '1rem', background: '#fafbff' }}>
          <div className="field"><label>Question {i + 1}</label><input className="input" required value={q.text} onChange={(e) => setQ(i, { text: e.target.value })} /></div>
          {q.options.map((o, j) => (
            <div className="row" key={j} style={{ marginBottom: '.5rem', flexWrap: 'nowrap' }}>
              <input type="radio" name={`c${i}`} checked={q.correctIndex === j} onChange={() => setQ(i, { correctIndex: j })} title="Mark as correct answer" aria-label={`Option ${j + 1} is correct`} />
              <input className="input" placeholder={`Option ${j + 1}${j < 2 ? '' : ' (optional)'}`} required={j < 2} value={o} onChange={(e) => setOpt(i, j, e.target.value)} />
            </div>
          ))}
          <span className="muted small">Select the radio button next to the correct answer.</span>
          {f.questions.length > 1 && <div><button type="button" className="btn btn-sm btn-danger" style={{ marginTop: '.6rem' }} onClick={() => setF({ ...f, questions: f.questions.filter((_, k) => k !== i) })}>Remove question</button></div>}
        </div>
      ))}
      <div className="row"><button type="button" className="btn btn-ghost" onClick={() => setF({ ...f, questions: [...f.questions, newQuestion()] })}>Add question</button><button className="btn">Save quiz</button><button type="button" className="btn btn-ghost" onClick={onDone}>Cancel</button></div>
    </form>
  );
}

export default function QuizBuilder({ courseId }) {
  const { data, reload } = useFetch(`/courses/${courseId}/quizzes`);
  const [editing, setEditing] = useState(null); // 'new' | quiz
  const [results, setResults] = useState(null);

  const showResults = async (q) => { const { data: r } = await api.get(`/quizzes/${q._id}/submissions`); setResults({ quiz: q, list: r.submissions }); };
  const done = () => { setEditing(null); reload(); };

  if (editing) return <QuizEditor courseId={courseId} quiz={editing === 'new' ? null : editing} onDone={done} />;

  return (
    <div>
      <button className="btn" onClick={() => setEditing('new')} style={{ marginBottom: '1rem' }}>Create quiz</button>
      {data?.quizzes.length === 0 && <div className="empty">No quizzes yet. Multiple-choice quizzes are graded automatically.</div>}
      {data?.quizzes.map((q) => (
        <div className="card row between" key={q._id} style={{ marginBottom: '.8rem' }}>
          <div><b>{q.title}</b><br /><span className="muted small">{q.questions.length} questions · pass mark {q.passPercentage}%</span></div>
          <div className="row"><button className="btn btn-sm btn-ghost" onClick={() => showResults(q)}>Results</button><button className="btn btn-sm btn-ghost" onClick={() => setEditing(q)}>Edit</button>
            <button className="btn btn-sm btn-danger" onClick={async () => { if (window.confirm('Delete this quiz and its results?')) { await api.delete(`/quizzes/${q._id}`); reload(); } }}>Delete</button></div>
        </div>
      ))}
      {results && (
        <>
          <h3 style={{ marginTop: '1.6rem' }}>Results: {results.quiz.title}</h3>
          {results.list.length === 0 ? <p className="muted">No attempts yet.</p> : (
            <div className="table-wrap"><table><thead><tr><th>Student</th><th>Score</th><th>Result</th><th>Date</th></tr></thead><tbody>
              {results.list.map((s) => <tr key={s._id}><td>{s.student?.name}<br /><span className="muted small">{s.student?.email}</span></td><td>{s.score}/{s.total} ({s.percent}%)</td><td><span className={`badge badge-${s.passed ? 'passed' : 'failed'}`}>{s.passed ? 'Passed' : 'Not passed'}</span></td><td>{new Date(s.createdAt).toLocaleDateString()}</td></tr>)}
            </tbody></table></div>
          )}
        </>
      )}
    </div>
  );
}
