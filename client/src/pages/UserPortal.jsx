import { Link } from 'react-router-dom';

function UserPortal() {
  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h1>User Portal</h1>
        <p>Choose how you want to continue</p>

        <div className="stack-form">
          <Link to="/user/login" className="btn btn-primary">Login</Link>
          <Link to="/user/register" className="btn btn-secondary">Register</Link>
        </div>
      </div>
    </div>
  );
}

export default UserPortal;
