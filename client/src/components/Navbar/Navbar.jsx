import { useAuth } from '../../context/AuthContext';

function Navbar({ role, title }) {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">{role}</p>
        <h1>{title}</h1>
      </div>
      <div className="topbar-actions">
        <div className="user-pill">
          <strong>{user?.username || 'Guest'}</strong>
          <small>{user?.email}</small>
        </div>
        <button className="btn btn-secondary" onClick={logout}>Logout</button>
      </div>
    </header>
  );
}

export default Navbar;
