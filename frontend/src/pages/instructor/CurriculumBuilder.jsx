import { useState } from 'react';
import api, { errMsg } from '../../api/axios';
import { minutes } from '../../utils/format';

const blank = { title: '', videoUrl: '', duration: '', isPreview: false, resources: '' };
const toText = (res = []) => res.map((r) => `${r.title} | ${r.url}`).join('\n');
const toResources = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
  const [title, url] = l.includes('|') ? l.split('|').map((s) => s.trim()) : [l, l];
  return { title, url };
});

function LessonForm({ initial, onSave, onCancel }) {
  const [f, setF] = useState(initial);
  const on = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  return (
    <form className="card" style={{ margin: '.6rem 1rem', background: '#fafbff' }} onSubmit={(e) => { e.preventDefault(); onSave({ ...f, duration: Number(f.duration) || 0, resources: toResources(f.resources) }); }}>
      <div className="form-grid">
        <div className="field"><label>Lesson title</label><input className="input" required value={f.title} onChange={on('title')} /></div>
        <div className="field"><label>Duration (minutes)</label><input className="input" type="number" min="0" value={f.duration} onChange={on('duration')} /></div>
      </div>
      <div className="field"><label>Video URL (mp4, Cloudinary, Mux, S3 or YouTube)</label><input className="input" value={f.videoUrl} onChange={on('videoUrl')} placeholder="https://…" /></div>
      <div className="field"><label>Resources (one per line: Title | URL)</label><textarea style={{ minHeight: 70 }} value={f.resources} onChange={on('resources')} /></div>
      <label className="row" style={{ fontWeight: 500 }}><input type="checkbox" checked={f.isPreview} onChange={on('isPreview')} style={{ width: 'auto' }} /> Free preview for visitors</label>
      <div className="row" style={{ marginTop: '.8rem' }}><button className="btn btn-sm">Save lesson</button><button type="button" className="btn btn-sm btn-ghost" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}

export default function CurriculumBuilder({ courseId, curriculum, reload }) {
  const [title, setTitle] = useState('');
  const [adding, setAdding] = useState(null); // sectionId
  const [editing, setEditing] = useState(null); // lessonId
  const [err, setErr] = useState('');

  const run = async (fn) => { setErr(''); try { await fn(); await reload(); } catch (e) { setErr(errMsg(e)); } };

  return (
    <div>
      {err && <div className="alert alert-error">{err}</div>}
      {curriculum.map((s) => (
        <div className="curr-sec" key={s._id}>
          <div className="head">
            <span>{s.title}</span>
            <span className="row">
              <button className="btn btn-sm btn-ghost" onClick={() => setAdding(s._id)}>Add lesson</button>
              <button className="btn btn-sm btn-ghost" onClick={() => { const t = window.prompt('Rename module', s.title); if (t) run(() => api.put(`/sections/${s._id}`, { title: t })); }}>Rename</button>
              <button className="btn btn-sm btn-danger" onClick={() => window.confirm('Delete this module and its lessons?') && run(() => api.delete(`/sections/${s._id}`))}>Delete</button>
            </span>
          </div>
          {s.lessons.map((l) => editing === l._id ? (
            <LessonForm key={l._id} initial={{ ...l, duration: l.duration || '', resources: toText(l.resources) }} onCancel={() => setEditing(null)} onSave={(body) => run(async () => { await api.put(`/lessons/${l._id}`, body); setEditing(null); })} />
          ) : (
            <div className="curr-les" key={l._id}>
              <span>{l.title} {l.isPreview && <span className="badge">Preview</span>} {!l.videoUrl && <span className="badge badge-pending">No video</span>}</span>
              <span className="row"><span className="muted small">{minutes(l.duration)}</span>
                <button className="btn btn-sm btn-ghost" onClick={() => setEditing(l._id)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => window.confirm('Delete this lesson?') && run(() => api.delete(`/lessons/${l._id}`))}>Delete</button></span>
            </div>
          ))}
          {adding === s._id && <LessonForm initial={blank} onCancel={() => setAdding(null)} onSave={(body) => run(async () => { await api.post(`/sections/${s._id}/lessons`, body); setAdding(null); })} />}
        </div>
      ))}
      {curriculum.length === 0 && <div className="empty" style={{ marginBottom: '1rem' }}>Start by adding a module, then add lessons to it.</div>}
      <form className="row" onSubmit={(e) => { e.preventDefault(); run(async () => { await api.post(`/courses/${courseId}/sections`, { title }); setTitle(''); }); }}>
        <input className="input" style={{ flex: 1, minWidth: 200 }} placeholder="New module title, e.g. Module 1: HTML & CSS" required value={title} onChange={(e) => setTitle(e.target.value)} />
        <button className="btn">Add module</button>
      </form>
    </div>
  );
}
