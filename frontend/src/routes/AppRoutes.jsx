import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ADMIN_ROLES, MANAGEMENT_ROLES } from '../utils/constants';
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';
import MainLayout from '../components/layout/MainLayout';
import Loader from '../components/common/Loader';
import CookieConsent from '../components/common/CookieConsent';

// Pages
import Login from '../pages/authentication/Login';
import Showcase from '../pages/showcase/Showcase';
import Register from '../pages/authentication/Register';
import Dashboard from '../pages/dashboard/Dashboard';
import Projects from '../pages/projects/Projects';
import ConstructionSites from '../pages/construction-sites/ConstructionSites';
import Tasks from '../pages/tasks/Tasks';
import EstimationDashboard from '../pages/estimation/EstimationDashboard';
import DocumentsVault from '../pages/documents/DocumentsVault';
import TeamCollaboration from '../pages/collaboration/TeamCollaboration';
import UserProfile from '../pages/profile/UserProfile';
import PrivacyPolicy from '../pages/legal/PrivacyPolicy';
import TermsAndConditions from '../pages/legal/TermsAndConditions';

// Root route dispatcher: unauthenticated visitors land on Showcase before Login;
// authenticated users go to Dashboard (workers redirect to /tasks).
const RootRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader fullScreen message="Loading Hylire Systems..." />;
  }

  if (!user) {
    return <Showcase />;
  }

  if (user.role === 'worker') {
    return <Navigate to="/tasks" replace />;
  }

  return (
    <MainLayout>
      <Dashboard />
    </MainLayout>
  );
};

// Global fallback route dispatcher
const FallbackRoute = () => {
  const { user } = useAuth();
  if (user?.role === 'worker') {
    return <Navigate to="/tasks" replace />;
  }
  return <Navigate to="/" replace />;
};

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public 3D Architectural Showcase */}
        <Route path="/showcase" element={<Showcase />} />

        {/* Public Legal Pages */}
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
        <Route path="/terms" element={<TermsAndConditions />} />
        <Route path="/terms-and-conditions" element={<Navigate to="/terms" replace />} />

        {/* Public Authentication Routes */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        {/* Builder-only Account Creation & Provisioning Portal */}
        <Route
          path="/register"
          element={
            <ProtectedRoute allowedRoles={ADMIN_ROLES}>
              <MainLayout>
                <Register />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Public Showcase for visitors; Dashboard for signed-in users */}
        <Route path="/" element={<RootRoute />} />

        {/* Projects - Not accessible to worker role */}
        <Route
          path="/projects"
          element={
            <ProtectedRoute allowedRoles={MANAGEMENT_ROLES}>
              <MainLayout>
                <Projects />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Construction Sites - Not accessible to worker role */}
        <Route
          path="/sites"
          element={
            <ProtectedRoute allowedRoles={MANAGEMENT_ROLES}>
              <MainLayout>
                <ConstructionSites />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Tasks - Primary operational workbench for workers */}
        <Route
          path="/tasks"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Tasks />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/calculators"
          element={
            <ProtectedRoute>
              <MainLayout>
                <EstimationDashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/documents"
          element={
            <ProtectedRoute>
              <MainLayout>
                <DocumentsVault />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <MainLayout>
                <TeamCollaboration />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <MainLayout>
                <UserProfile />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Fallback Redirect */}
        <Route path="*" element={<FallbackRoute />} />
      </Routes>
      <CookieConsent />
    </BrowserRouter>
  );
};

export default AppRoutes;
