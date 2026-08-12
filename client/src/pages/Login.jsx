import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login({ mode = 'ADMIN' }) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const pageTitle = mode === 'ADMIN' ? 'Admin Login' : 'User Login';
  const showRegister = mode === 'USER';
  const [form, setForm] = useState({ username: mode === 'ADMIN' ? 'admin' : '', password: mode === 'ADMIN' ? 'Admin@123' : '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.username.trim() || !form.password) {
      setError('Please enter both username and password.');
      return;
    }

    setLoading(true);

    try {
      const result = await login(form);
      if (result.user.role === 'ADMIN') {
        navigate('/admin-dashboard');
      } else {
        navigate('/customer-dashboard');
      }
    } catch (err) {
      const networkMessage = 'Unable to connect to the server. Please make sure the backend API is running on port 5000.';
      const message = err.response?.data?.message
        || (err.message === 'Network Error' ? networkMessage : err.message)
        || 'Invalid username or password.';
      setError(message);
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page login-page">
      <div className="login-card">
        <div className="login-form-panel">
          <div className="login-header">
            <h1>{pageTitle}</h1>
          </div>

          {error && <div className="alert alert-danger login-error">{error}</div>}

          <form onSubmit={handleSubmit} className="login-form-grid">
            <div className="input-field">
              <div className="input-with-icon username-field">
                <input
                  type="text"
                  name="username"
                  placeholder="Enter your username"
                  value={form.username}
                  onChange={handleChange}
                  disabled={loading}
                />
                <span className="input-icon">👤</span>
              </div>
            </div>

            <div className="input-field">
              <div className="input-with-icon password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  disabled={loading}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div className="forgot-row">
              <button type="button" className="link-button" onClick={(e) => e.preventDefault()}>
                Forgot Password?
              </button>
            </div>

            <button type="submit" className="btn btn-primary btn-login" disabled={loading}>
              {loading ? (
                <>
                  <span className="button-loader"></span>
                  Logging in...
                </>
              ) : (
                'Login'
              )}
            </button>
          </form>

          {showRegister && (
            <p className="register-text">
              Don't have an account? <Link to="/register">Register</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;
