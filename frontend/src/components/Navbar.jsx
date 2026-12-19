import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../utils/format';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="nav">
      <div className="container nav-in">
        <Link to="/" className="logo">Edu<span>Motion</span></Link>
        <nav className="nav-links">
          <NavLink to="/courses">Explore courses</NavLink>
          {user?.role === 'student' && <NavLink to="/my-learning">My learning</NavLink>}
          {user ? (
            <>
              <NavLink to={dashboardPath(user.role)} end>Dashboard</NavLink>
              <NavLink to="/profile">{user.name.split(' ')[0]}</NavLink>
              <button className="btn btn-ghost btn-sm" onClick={() => { logout(); navigate('/'); }}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <Link to="/register" className="btn btn-sm">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
