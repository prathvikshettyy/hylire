import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import MobileBottomNav from './MobileBottomNav';
import ConfirmationDialog from '../common/ConfirmationDialog';
import { hasCookieConsent } from '../common/CookieConsent';
import { useAuth } from '../../hooks/useAuth';

const MainLayout = ({ children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('hylire_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [sidebarAnim, setSidebarAnim] = useState('');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const spotlightRef = useRef(null);
  const rafRef = useRef(null);
  const sidebarAnimTimerRef = useRef(null);

  const handlePointerMove = useCallback((e) => {
    const el = spotlightRef.current;
    if (!el || rafRef.current) return;
    const { clientX, clientY } = e;
    rafRef.current = window.requestAnimationFrame(() => {
      el.style.setProperty('--ambient-x', `${clientX}px`);
      el.style.setProperty('--ambient-y', `${clientY}px`);
      rafRef.current = null;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      if (sidebarAnimTimerRef.current) window.clearTimeout(sidebarAnimTimerRef.current);
    };
  }, []);

  const handleToggleSidebar = useCallback(() => {
    const next = !sidebarCollapsed;
    setSidebarCollapsed(next);
    try {
      if (hasCookieConsent('preferences')) {
        localStorage.setItem('hylire_sidebar_collapsed', String(next));
      }
    } catch {
      // ignore storage errors
    }
    setSidebarAnim(next ? 'is-collapsing' : 'is-expanding');
    if (sidebarAnimTimerRef.current) window.clearTimeout(sidebarAnimTimerRef.current);
    sidebarAnimTimerRef.current = window.setTimeout(() => {
      setSidebarAnim('');
    }, 280);
  }, [sidebarCollapsed]);

  const handleRequestLogout = useCallback(() => {
    setMobileMenuOpen(false);
    setShowLogoutConfirm(true);
  }, []);

  const handleConfirmLogout = useCallback(() => {
    setShowLogoutConfirm(false);
    navigate('/', { replace: true });
    logout();
  }, [navigate, logout]);

  // Automatically close drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Prevent background scrolling when mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <div
      className={`app-container${sidebarCollapsed ? ' sidebar-collapsed' : ''}${sidebarAnim ? ` ${sidebarAnim}` : ''}`}
      onPointerMove={handlePointerMove}
    >
      {/* Layer 0: Fixed Ambient Light Field */}
      <div className="ambient-canvas" aria-hidden="true">
        <span className="ambient-orb ambient-orb-1" />
        <span className="ambient-orb ambient-orb-2" />
        <span className="ambient-orb ambient-orb-3" />
        <span ref={spotlightRef} className="ambient-spotlight" />
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Layer 1: Glass Sidebar Navigation */}
      <Sidebar
        isOpen={mobileMenuOpen}
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
        onClose={() => setMobileMenuOpen(false)}
        onRequestLogout={handleRequestLogout}
      />

      {/* Layer 1b: Fixed Viewport Header (outside transformed .app-content) */}
      <Header
        onOpenMenu={() => setMobileMenuOpen(true)}
        onRequestLogout={handleRequestLogout}
      />

      {/* Main Content Area */}
      <div className="app-content">
        <main className="app-main">
          <div key={location.pathname} className="motion-page">
            {children}
          </div>
        </main>
      </div>

      {/* Fixed Glass Bottom Tab Bar for Mobile */}
      <MobileBottomNav />

      {/* Logout Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showLogoutConfirm}
        title="Log out of Hylire?"
        message="Are you sure you want to log out? You will need to sign in again to access your projects and workspace."
        confirmLabel="Log Out"
        cancelLabel="Stay Signed In"
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </div>
  );
};

export default MainLayout;
