import { useSearchParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import CourseCard from '../components/CourseCard';
import Loader from '../components/Loader';

export default function ExploreCourses() {
  const [sp, setSp] = useSearchParams();
  const params = Object.fromEntries(sp.entries());
  const { data, loading, error } = useFetch('/courses', { ...params, limit: 12 });
  const { data: cats } = useFetch('/courses/categories');

  const set = (key, value) => {
    const next = new URLSearchParams(sp);
    value ? next.set(key, value) : next.delete(key);
    if (key !== 'page') next.delete('page');
    setSp(next);
  };
  const page = Number(params.page) || 1;

  return (
    <div className="container page">
      <h1 style={{ fontSize: '2.2rem' }}>Explore courses</h1>
      <div className="card form-grid" style={{ marginBottom: '1.6rem' }}>
        <div><label htmlFor="q">Search</label><input id="q" className="input" defaultValue={params.q || ''} placeholder="Title or topic" onKeyDown={(e) => e.key === 'Enter' && set('q', e.target.value)} onBlur={(e) => e.target.value !== (params.q || '') && set('q', e.target.value)} /></div>
        <div><label htmlFor="cat">Category</label>
          <select id="cat" value={params.category || ''} onChange={(e) => set('category', e.target.value)}>
            <option value="">All categories</option>
            {cats?.categories.map((c) => <option key={c}>{c}</option>)}
          </select></div>
        <div><label htmlFor="lvl">Level</label>
          <select id="lvl" value={params.difficulty || ''} onChange={(e) => set('difficulty', e.target.value)}>
            <option value="">Any level</option><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
          </select></div>
        <div><label htmlFor="pr">Price</label>
          <select id="pr" value={params.price || ''} onChange={(e) => set('price', e.target.value)}>
            <option value="">Free and paid</option><option value="free">Free</option><option value="paid">Paid</option>
          </select></div>
        <div><label htmlFor="so">Sort by</label>
          <select id="so" value={params.sort || 'newest'} onChange={(e) => set('sort', e.target.value)}>
            <option value="newest">Newest</option><option value="popular">Most popular</option><option value="rating">Top rated</option><option value="priceLow">Price: low to high</option><option value="priceHigh">Price: high to low</option>
          </select></div>
      </div>

      {loading ? <Loader /> : error ? <div className="alert alert-error">{error}</div> : data.courses.length === 0 ? (
        <div className="empty">No courses match these filters. Try removing one.</div>
      ) : (
        <>
          <p className="muted">{data.total} course{data.total !== 1 && 's'} found</p>
          <div className="grid">{data.courses.map((c) => <CourseCard key={c._id} course={c} />)}</div>
          {data.pages > 1 && (
            <div className="pager">
              <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => set('page', page - 1)}>Previous</button>
              <span className="muted" style={{ alignSelf: 'center' }}>Page {data.page} of {data.pages}</span>
              <button className="btn btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => set('page', page + 1)}>Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
