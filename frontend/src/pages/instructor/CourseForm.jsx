import { useState } from 'react';
import api, { errMsg } from '../../api/axios';

const empty = { title: '', description: '', category: '', difficulty: 'beginner', price: 0, thumbnail: '', prerequisites: '' };

export default function CourseForm({ course, onSaved }) {
  const [form, setForm] = useState(course ? { ...course, prerequisites: (course.prerequisites || []).join(', ') } : empty);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const on = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setOk('');
    const payload = {
      title: form.title, description: form.description, category: form.category, difficulty: form.difficulty,
      price: Number(form.price) || 0, thumbnail: form.thumbnail,
      prerequisites: form.prerequisites.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      const { data } = course ? await api.put(`/courses/${course._id}`, payload) : await api.post('/courses', payload);
      setOk('Course saved');
      onSaved?.(data.course);
    } catch (err) { setError(errMsg(err)); }
  };

  return (
    <form className="card" onSubmit={submit}>
      {error && <div className="alert alert-error">{error}</div>}
      {ok && <div className="alert alert-ok">{ok}</div>}
      <div className="field"><label htmlFor="t">Title</label><input id="t" className="input" required value={form.title} onChange={on('title')} /></div>
      <div className="field"><label htmlFor="d">Description</label><textarea id="d" required value={form.description} onChange={on('description')} /></div>
      <div className="form-grid">
        <div className="field"><label htmlFor="c">Category</label><input id="c" className="input" required placeholder="e.g. Web Development" value={form.category} onChange={on('category')} /></div>
        <div className="field"><label htmlFor="l">Difficulty</label><select id="l" value={form.difficulty} onChange={on('difficulty')}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></div>
        <div className="field"><label htmlFor="p">Price in ৳ (0 = free)</label><input id="p" type="number" min="0" className="input" value={form.price} onChange={on('price')} /></div>
      </div>
      <div className="field"><label htmlFor="th">Thumbnail image URL</label><input id="th" className="input" placeholder="https://…" value={form.thumbnail} onChange={on('thumbnail')} /></div>
      <div className="field"><label htmlFor="pr">Prerequisites (comma separated)</label><input id="pr" className="input" value={form.prerequisites} onChange={on('prerequisites')} /></div>
      <button className="btn">{course ? 'Save changes' : 'Create course'}</button>
    </form>
  );
}
