import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { adminLogin } from '../services/authService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useRestaurant } from '../context/RestaurantContext';
import { useToast } from '../components/Toast';
import '../styles/auth.css';

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const { settings } = useRestaurant();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await adminLogin({ email, password });
      setSession(data.token, data.user);
      showToast('Administrator access granted.', 'success');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Administrator authentication failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-auth-page">
      <div className="admin-auth-card">
        <Link to="/" className="auth-back-link">
          <ArrowLeft size={15} /> Back to Home
        </Link>

        <div className="admin-auth-badge">
          <ShieldCheck size={15} /> Authorized Operations Portal
        </div>

        <h1 className="auth-title">Admin Login</h1>
        <p className="auth-subtitle">
          {settings.restaurantName} Management Console — restricted to verified restaurant administrators.
        </p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="admin-email">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              className="form-input"
              placeholder="admin@spicecraft.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="admin-password">
              Admin Password
            </label>
            <input
              id="admin-password"
              type="password"
              className="form-input"
              placeholder="Enter administrator password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="auth-row-links">
            <Link to="/admin/forgot-password" className="auth-link" style={{ color: '#fbbf24' }}>
              Forgot Password?
            </Link>
          </div>

          <button type="submit" className="btn-admin-submit" disabled={submitting}>
            <ShieldCheck size={17} />
            {submitting ? 'Verifying Credentials...' : 'Admin Login'}
          </button>
        </form>

        <div className="admin-security-note">
          <Lock size={15} />
          <span>
            Role-protected endpoint. Customer accounts cannot access the Admin Dashboard.
          </span>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
