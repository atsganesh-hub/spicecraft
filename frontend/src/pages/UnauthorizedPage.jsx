import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const UnauthorizedPage = () => {
  const { user, logout } = useAuth();

  const homePath = user?.role === 'ADMIN' ? '/admin/dashboard' : user?.role === 'USER' ? '/user/home' : '/';

  return (
    <div className="user-auth-page">
      <div
        style={{
          maxWidth: 480,
          width: '100%',
          background: '#fff',
          padding: 36,
          borderRadius: 20,
          border: '1px solid var(--brand-border)',
          textAlign: 'center',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: 16,
            background: '#fee2e2',
            color: '#b91c1c',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
          }}
        >
          <ShieldAlert size={30} />
        </div>
        <h1 style={{ fontSize: '1.6rem', marginBottom: 8 }}>Access Restricted</h1>
        <p style={{ color: 'var(--brand-muted)', marginBottom: 22 }}>
          {user?.role === 'USER'
            ? 'Customer accounts are not permitted to view Administrator pages.'
            : user?.role === 'ADMIN'
            ? 'Administrator accounts cannot access Customer-only ordering routes.'
            : 'You do not have permission to access this page.'}
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Link to={homePath} className="btn btn-primary">
            Return to My Portal
          </Link>
          {user && (
            <button className="btn btn-secondary" onClick={logout}>
              Logout
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
