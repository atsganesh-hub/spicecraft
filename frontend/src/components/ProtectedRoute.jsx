import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRole, children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Verifying session...</p>
      </div>
    );
  }

  if (!user) {
    const loginPath = allowedRole === 'ADMIN' ? '/admin/login' : '/user/login';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (user.role !== allowedRole) {
    return <Navigate to="/unauthorized" state={{ requiredRole: allowedRole }} replace />;
  }

  return children;
};

export default ProtectedRoute;
