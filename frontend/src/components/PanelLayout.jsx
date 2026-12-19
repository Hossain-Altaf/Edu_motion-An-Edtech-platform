import { NavLink, Outlet } from 'react-router-dom';

export default function PanelLayout({ title, links }) {
  return (
    <div className="container page">
      <div className="panel">
        <aside className="side">
          <h4>{title}</h4>
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>)}
        </aside>
        <main><Outlet /></main>
      </div>
    </div>
  );
}
