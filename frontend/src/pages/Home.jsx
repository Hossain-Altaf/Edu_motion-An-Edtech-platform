import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import CourseCard from '../components/CourseCard';
import Loader from '../components/Loader';

const outline = [
  { mod: 'Module 1: HTML & CSS', lessons: [['Introduction to HTML', true], ['HTML Forms', true], ['HTML Assignment', false]] },
  { mod: 'Module 2: JavaScript', lessons: [['JavaScript Basics', false], ['DOM Manipulation', false], ['JavaScript Quiz', false]] },
];

export default function Home() {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const { data, loading } = useFetch('/courses', { sort: 'popular', limit: 6 });

  return (
    <>
      <section className="hero">
        <div className="container hero-in">
          <div>
            <h1>Finish the course, not just the signup.</h1>
            <p className="lead">Watch lectures, take quizzes and track every lesson you complete. Instructors publish courses; admins keep the platform in order.</p>
            <form className="search" onSubmit={(e) => { e.preventDefault(); navigate(`/courses?q=${encodeURIComponent(q)}`); }}>
              <input className="input" placeholder="Search courses, e.g. JavaScript" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search courses" />
              <button className="btn">Search</button>
            </form>
            <span className="muted small">Or <Link to="/register">create a free account</Link> to start learning.</span>
          </div>
          <div className="outline" aria-hidden="true">
            <h4>Complete Web Development</h4>
            {outline.map((m) => (
              <div key={m.mod}>
                <div className="mod">{m.mod}</div>
                {m.lessons.map(([name, done]) => (
                  <div className="les" key={name}><span className={`tick ${done ? 'done' : ''}`}>{done && '✓'}</span>{name}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="row between"><h2>Popular courses</h2><Link to="/courses">See all courses</Link></div>
        {loading ? <Loader /> : data?.courses.length ? (
          <div className="grid">{data.courses.map((c) => <CourseCard key={c._id} course={c} />)}</div>
        ) : <div className="empty">No courses published yet.</div>}
      </section>

      <section className="section container">
        <h2>One platform, three roles</h2>
        <div className="roles">
          <div className="card"><h3>Students</h3><ul><li>Enroll and watch video lectures</li><li>Resume where you stopped</li><li>Take quizzes with instant results</li></ul></div>
          <div className="card"><h3>Instructors</h3><ul><li>Build modules and lessons</li><li>Create quizzes and review scores</li><li>See who is enrolled and how far they got</li></ul></div>
          <div className="card"><h3>Admins</h3><ul><li>Approve or reject new courses</li><li>Manage students and instructors</li><li>Monitor platform activity</li></ul></div>
        </div>
      </section>
    </>
  );
}
