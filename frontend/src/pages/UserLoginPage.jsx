import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, LogIn } from 'lucide-react';
import { userLogin } from '../services/authService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useRestaurant } from '../context/RestaurantContext';
import { useToast } from '../components/Toast';
import logoSvg from '../assets/logo.svg';
import '../styles/auth.css';

const UserLoginPage = () => {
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
      const data = await userLogin({ email, password });
      setSession(data.token, data.user);
      showToast(`Welcome back, ${data.user.name}!`, 'success');
      navigate('/user/home', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to sign in.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="user-auth-page">
      <div className="user-auth-shell">
        <aside className="user-auth-showcase">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
              <img
                src={settings.logo || logoSvg}
                alt={settings.restaurantName}
                style={{ width: 42, height: 42, borderRadius: 10 }}
              />
              <strong style={{ fontSize: '1.2rem' }}>{settings.restaurantName}</strong>
            </div>
            <h2>Craving Something Freshly Cooked?</h2>
            <p>Sign in with your customer account to browse today's specials, reserve a dining table, or order takeaway.</p>
            <ul className="auth-perk-list">
              <li>
                <CheckCircle2 size={17} /> Browse full Veg & Non-Veg menu
              </li>
              <li>
                <CheckCircle2 size={17} /> Instant Dine-in table reservation
              </li>
              <li>
                <CheckCircle2 size={17} /> Live kitchen order tracking
              </li>
              <li>
                <CheckCircle2 size={17} /> Simple Pay-at-Restaurant billing
              </li>
            </ul>
          </div>
          <p style={{ fontSize: '0.82rem', opacity: 0.85 }}>Customer Dining & Takeaway Portal</p>
        </aside>

        <main className="user-auth-form-panel">
          <Link to="/" className="auth-back-link">
            <ArrowLeft size={15} /> Back to Home
          </Link>

          <h1 className="auth-title">User Login</h1>
          <p className="auth-subtitle">Sign in to your customer account to start ordering.</p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="user-email">
                User Email
              </label>
              <input
                id="user-email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="user-password">
                Password
              </label>
              <input
                id="user-password"
                type="password"
                className="form-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="auth-row-links">
              <Link to="/user/forgot-password" className="auth-link">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px 18px' }}
              disabled={submitting}
            >
              <LogIn size={17} />
              {submitting ? 'Signing In...' : 'Login'}
            </button>
          </form>

          <p style={{ marginTop: 22, fontSize: '0.9rem', color: 'var(--brand-muted)', textAlign: 'center' }}>
            Don&apos;t have an account?{' '}
            <Link to="/user/signup" className="auth-link">
              Sign Up
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
};

export default UserLoginPage;
