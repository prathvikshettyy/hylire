import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loader from '../components/common/Loader';

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader fullScreen message="Loading Hylire Systems..." />;
  }

  if (user) {
    return <Navigate to={user.role === 'worker' ? '/tasks' : '/'} replace />;
  }

  return children;
};

export default PublicRoute;
