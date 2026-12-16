import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, UserPlus } from 'lucide-react';
import { userSignup } from '../services/authService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useRestaurant } from '../context/RestaurantContext';
import { useToast } from '../components/Toast';
import logoSvg from '../assets/logo.svg';
import '../styles/auth.css';

const UserSignupPage = () => {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const { settings } = useRestaurant();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters long.');
    }
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match.');
    }

    setSubmitting(true);
    try {
      const data = await userSignup({
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        password: form.password,
      });
      setSession(data.token, data.user);
      showToast('Account created! Welcome to SpiceCraft.', 'success');
      navigate('/user/home', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create account.'));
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
            <h2>Create Your Customer Account</h2>
            <p>Join our dining community for quick table reservations, special offers, and live order updates.</p>
            <ul className="auth-perk-list">
              <li>
                <CheckCircle2 size={17} /> Exclusive customer discount codes
              </li>
              <li>
                <CheckCircle2 size={17} /> Save contact details for faster takeaway
              </li>
              <li>
                <CheckCircle2 size={17} /> View itemized bills & order history
              </li>
            </ul>
          </div>
          <p style={{ fontSize: '0.82rem', opacity: 0.85 }}>Customer Registration Only</p>
        </aside>

        <main className="user-auth-form-panel">
          <Link to="/" className="auth-back-link">
            <ArrowLeft size={15} /> Back to Home
          </Link>

          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Sign up to order fresh food for Dine-in or Takeaway.</p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="signup-name">
                Full Name
              </label>
              <input
                id="signup-name"
                name="name"
                type="text"
                className="form-input"
                placeholder="Your full name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signup-email">
                Email Address
              </label>
              <input
                id="signup-email"
                name="email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="signup-phone">
                  Phone Number
                </label>
                <input
                  id="signup-phone"
                  name="phone"
                  type="tel"
                  className="form-input"
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="signup-address">
                  Address (Optional)
                </label>
                <input
                  id="signup-address"
                  name="address"
                  type="text"
                  className="form-input"
                  placeholder="Neighborhood / Street"
                  value={form.address}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="signup-password">
                  Password
                </label>
                <input
                  id="signup-password"
                  name="password"
                  type="password"
                  className="form-input"
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="signup-confirm">
                  Confirm Password
                </label>
                <input
                  id="signup-confirm"
                  name="confirmPassword"
                  type="password"
                  className="form-input"
                  placeholder="Repeat password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px 18px', marginTop: 6 }}
              disabled={submitting}
            >
              <UserPlus size={17} />
              {submitting ? 'Creating Account...' : 'Create Customer Account'}
            </button>
          </form>

          <p style={{ marginTop: 18, fontSize: '0.9rem', color: 'var(--brand-muted)', textAlign: 'center' }}>
            Already have a customer account?{' '}
            <Link to="/user/login" className="auth-link">
              User Login
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
};

export default UserSignupPage;
