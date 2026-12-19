import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container row between">
        <span>© {new Date().getFullYear()} Lernova. Learn, teach and manage in one place.</span>
        <span>Built with MongoDB, Express, React and Node.js · <Link to="/admin/login">Admin login</Link></span>
      </div>
    </footer>
  );
}
