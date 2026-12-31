import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loader from '../components/common/Loader';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader fullScreen message="Loading Hylire Systems..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If worker tries to access a restricted route, redirect to /tasks
  if (allowedRoles && !allowedRoles.includes(String(user.role || '').toLowerCase())) {
    return <Navigate to={user.role === 'worker' ? '/tasks' : '/'} replace />;
  }

  return children;
};

export default ProtectedRoute;
