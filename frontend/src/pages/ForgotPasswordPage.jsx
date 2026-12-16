import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound } from 'lucide-react';
import { confirmPasswordReset, requestPasswordReset } from '../services/authService';
import { getErrorMessage } from '../services/api';
import '../styles/auth.css';

const ForgotPasswordPage = ({ portal = 'USER' }) => {
  const isAdmin = portal === 'ADMIN';
  const backPath = isAdmin ? '/admin/login' : '/user/login';

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const data = await requestPasswordReset({ email, portal });
      setMessage(
        data.devResetCode
          ? `${data.message} (Dev Reset Code: ${data.devResetCode})`
          : data.message
      );
      setStep(2);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const data = await confirmPasswordReset({ email, resetCode, newPassword, portal });
      setMessage(data.message);
      setStep(3);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const content = (
    <div style={{ width: '100%', maxWidth: 460 }}>
      <Link to={backPath} className="auth-back-link">
        <ArrowLeft size={15} /> Back to {isAdmin ? 'Admin Login' : 'User Login'}
      </Link>

      <h1 className="auth-title">{isAdmin ? 'Admin Password Recovery' : 'Reset Customer Password'}</h1>
      <p className="auth-subtitle">
        Enter your {isAdmin ? 'administrator' : 'registered customer'} email to receive a reset code.
      </p>

      {error && <div className="auth-error">{error}</div>}
      {message && <div className="auth-success">{message}</div>}

      {step === 1 && (
        <form onSubmit={handleRequestCode}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className={isAdmin ? 'btn-admin-submit' : 'btn btn-primary'}
            style={!isAdmin ? { width: '100%' } : undefined}
            disabled={loading}
          >
            <KeyRound size={16} />
            {loading ? 'Sending...' : 'Request Reset Code'}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleReset}>
          <div className="form-group">
            <label className="form-label">6-Digit Reset Code</label>
            <input
              type="text"
              className="form-input"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input
              type="password"
              className="form-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>
          <button
            type="submit"
            className={isAdmin ? 'btn-admin-submit' : 'btn btn-primary'}
            style={!isAdmin ? { width: '100%' } : undefined}
            disabled={loading}
          >
            {loading ? 'Updating...' : 'Confirm Password Reset'}
          </button>
        </form>
      )}

      {step === 3 && (
        <Link to={backPath} className="btn btn-primary" style={{ width: '100%' }}>
          Proceed to {isAdmin ? 'Admin Login' : 'User Login'}
        </Link>
      )}
    </div>
  );

  if (isAdmin) {
    return (
      <div className="admin-auth-page">
        <div className="admin-auth-card">{content}</div>
      </div>
    );
  }

  return (
    <div className="user-auth-page">
      <div
        style={{
          background: '#fff',
          padding: 36,
          borderRadius: 20,
          border: '1px solid var(--brand-border)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        {content}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
