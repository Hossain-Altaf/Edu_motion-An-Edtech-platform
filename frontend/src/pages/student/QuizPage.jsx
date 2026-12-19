import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import useFetch from '../../hooks/useFetch';
import Loader from '../../components/Loader';

export default function QuizPage() {
  const { quizId } = useParams();
  const { data, loading, error } = useFetch(`/quizzes/${quizId}`);
  const { data: hist, reload: reloadHistory } = useFetch(`/quizzes/${quizId}/submissions/me`);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');

  if (loading) return <Loader />;
  if (error) return <div className="container page"><div className="alert alert-error">{error}</div></div>;
  const { quiz } = data;

  const submit = async () => {
    setErr('');
    try {
      const { data: res } = await api.post(`/quizzes/${quizId}/submit`, { answers: quiz.questions.map((_, i) => (answers[i] ?? null)) });
      setResult(res); reloadHistory(); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setErr(errMsg(e)); }
  };
  const retry = () => { setResult(null); setAnswers({}); };
  const answered = Object.keys(answers).length;

  return (
    <div className="container page" style={{ maxWidth: 780 }}>
      <Link to={`/learn/${quiz.course}`} className="small">← Back to course</Link>
      <h1 style={{ fontSize: '2.2rem', marginTop: '.4rem' }}>{quiz.title}</h1>

      {result && (
        <div className="card" style={{ marginBottom: '1.6rem', textAlign: 'center' }}>
          <div className="score">{result.score}/{result.total}</div>
          <span className={`badge badge-${result.passed ? 'passed' : 'failed'}`}>{result.passed ? 'Passed' : 'Not passed'} · {result.percent}% (pass mark {result.passPercentage}%)</span>
          <div style={{ marginTop: '1rem' }}><button className="btn btn-ghost" onClick={retry}>Try again</button></div>
        </div>
      )}

      {quiz.questions.map((q, i) => (
        <div className="card" key={q._id} style={{ marginBottom: '1rem' }}>
          <h3>{i + 1}. {q.text}</h3>
          {q.options.map((opt, j) => {
            const r = result?.review[i];
            const cls = r ? (j === r.correctIndex ? 'right' : j === r.yourIndex ? 'wrong' : '') : answers[i] === j ? 'sel' : '';
            return (
              <label key={j} className={`q-opt ${cls}`}>
                <input type="radio" name={`q${i}`} disabled={!!result} checked={answers[i] === j} onChange={() => setAnswers({ ...answers, [i]: j })} />{opt}
              </label>
            );
          })}
        </div>
      ))}

      {err && <div className="alert alert-error">{err}</div>}
      {!result && <button className="btn" onClick={submit} disabled={!answered}>Submit answers ({answered}/{quiz.questions.length} answered)</button>}

      {hist?.submissions.length > 0 && (
        <>
          <h2 style={{ marginTop: '2.4rem' }}>Your attempts</h2>
          <div className="table-wrap"><table><thead><tr><th>Date</th><th>Score</th><th>Result</th></tr></thead><tbody>
            {hist.submissions.map((s) => <tr key={s._id}><td>{new Date(s.createdAt).toLocaleString()}</td><td>{s.score}/{s.total} ({s.percent}%)</td><td><span className={`badge badge-${s.passed ? 'passed' : 'failed'}`}>{s.passed ? 'Passed' : 'Not passed'}</span></td></tr>)}
          </tbody></table></div>
        </>
      )}
    </div>
  );
}
