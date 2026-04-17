import { useState } from 'react';
import axios from 'axios';
import './AdminLogin.css';

const AdminLogin = ({ onNavigate, onLogin }) => {
  const [secretKey, setSecretKey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/admin/login', {
        secretKey
      });

      // Store token and user data
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      // Call onLogin callback
      if (onLogin) {
        onLogin('admin', response.data.user);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid secret key');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-container">
        <div className="admin-login-card">
          <div className="admin-header">
            
            <h1>Admin Access</h1>
            <p>Enter the secret key to access admin panel</p>
          </div>

          <form onSubmit={handleSubmit} className="admin-form">
            <div className="form-group">
              <label htmlFor="secretKey">Secret Key</label>
              <input
                type="password"
                id="secretKey"
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                placeholder="Enter admin secret key"
                required
                autoFocus
              />
            </div>

            {error && (
              <div className="error-message">
                <span>⚠️</span> {error}
              </div>
            )}

            <button type="submit" className="admin-login-btn" disabled={loading}>
              {loading ? 'Verifying...' : 'Access Admin Panel'}
            </button>
          </form>

          <button className="back-home-btn" onClick={() => onNavigate('home')}>
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
