import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserPlus,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  Key,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { listUsers } from '../../services/authService';
import { ADMIN_ROLES, ROLE_OPTIONS } from '../../utils/constants';
import UsersDirectory from './UsersDirectory';

const Register = () => {
  const { user, token, register } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('engineer');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [showCreatedPw, setShowCreatedPw] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [lastCreated, setLastCreated] = useState(null);
  const [loading, setLoading] = useState(false);
  const [usersList, setUsersList] = useState([]);

  const isBuilder = Boolean(user && ADMIN_ROLES.includes(String(user.role || '').toLowerCase()));

  const loadUsers = useCallback(async () => {
    const users = await listUsers(token);
    setUsersList(users);
  }, [token]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim() || !fullName.trim() || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    const result = await register(email, password, fullName, role);
    setLoading(false);

    if (result.success) {
      setLastCreated({ fullName, email, role, password });
      setShowCreatedPw(false);
      setSuccess(`Account for "${fullName}" (${role.toUpperCase()}) created successfully.`);

      setEmail('');
      setFullName('');
      setPassword('password123');
      setRole('engineer');

      loadUsers();
    } else {
      setError(result.error || 'Failed to create user account.');
    }
  };

  if (!isBuilder) {
    return (
      <div className="main-view" style={{ maxWidth: 560, margin: '48px auto' }}>
        <div className="ops-empty" style={{ borderStyle: 'solid', borderColor: 'rgba(207, 99, 89, 0.35)' }}>
          <ShieldAlert size={40} style={{ color: 'var(--color-error)' }} aria-hidden="true" />
          <h1 className="ops-empty-title" style={{ fontSize: 'var(--text-xl)' }}>Access Restricted</h1>
          <p className="ops-empty-desc">
            Only users with the <strong>Builder</strong> or <strong>Admin</strong> role are authorized to provision
            new user accounts in Hylire.
          </p>
          <button type="button" className="dash-btn-copper" onClick={() => navigate('/')}>
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="main-view ops-view">
      {/* Header */}
      <header className="ops-header">
        <div className="ops-header-copy">
          <span className="dash-eyebrow">Access Management</span>
          <h1 className="dash-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>User Provisioning</span>
          </h1>
          <p className="dash-subtitle">
            Create and manage organization accounts for engineers, contractors, workers, and clients.
          </p>
        </div>
        <span className="dash-pill is-success">
          <ShieldCheck size={13} aria-hidden="true" />
          <span>Builder Authorized</span>
        </span>
      </header>

      <div className="usr-grid">
        {/* Left Column: Account Creation Form */}
        <section className="usr-panel" aria-label="Create new user account">
          <div className="est-panel-head">
            <h2 className="est-panel-title">
              <UserPlus size={17} strokeWidth={1.85} aria-hidden="true" />
              <span>Create New Account</span>
            </h2>
          </div>

          {error && (
            <div className="ops-banner is-error" role="alert">
              <span className="ops-banner-main">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{error}</span>
              </span>
            </div>
          )}

          {success && lastCreated && (
            <div className="ops-banner is-success" role="status" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
              <span className="ops-banner-main">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{success}</span>
              </span>
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '10px 12px',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4
                }}
              >
                <div><strong style={{ color: 'var(--text-primary)' }}>Email:</strong> {lastCreated.email}</div>
                <div style={{ textTransform: 'capitalize' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>Role:</strong> {lastCreated.role}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span>
                    <strong style={{ color: 'var(--text-primary)' }}>Initial Password:</strong>{' '}
                    <code>{showCreatedPw ? lastCreated.password : '••••••••'}</code>
                  </span>
                  <button
                    type="button"
                    className="dash-btn-outline"
                    style={{ padding: '3px 8px', fontSize: '0.68rem' }}
                    onClick={() => setShowCreatedPw((prev) => !prev)}
                  >
                    {showCreatedPw ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="ops-form-body" noValidate>
            <div className="ops-form-section">
              <h3 className="ops-form-section-title">Identity</h3>

              <div className="ops-field">
                <label htmlFor="reg-name" className="ops-label">
                  Full Name<span className="ops-req">*</span>
                </label>
                <input
                  id="reg-name"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Michael Scott"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="ops-field">
                <label htmlFor="reg-email" className="ops-label">
                  Email Address<span className="ops-req">*</span>
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className="form-input"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="ops-form-section">
              <h3 className="ops-form-section-title">Role &amp; Credentials</h3>

              <div className="ops-field">
                <label htmlFor="reg-role" className="ops-label">
                  System Role Assignment
                </label>
                <select
                  id="reg-role"
                  className="form-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ops-field">
                <label htmlFor="reg-password" className="ops-label">
                  Initial Password<span className="ops-req">*</span>
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <div className="auth-pw-wrap" style={{ flex: 1 }}>
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      className="form-input"
                      placeholder="Initial password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="auth-pw-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPassword(`Pass@${Math.floor(1000 + Math.random() * 9000)}`)}
                    className="dash-btn-outline"
                    style={{ minHeight: 42, padding: '0 12px' }}
                    title="Generate random password"
                  >
                    <Key size={13} aria-hidden="true" />
                    <span>Generate</span>
                  </button>
                </div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  Share this credential securely with the new team member.
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="dash-btn-copper"
              style={{ width: '100%', minHeight: 44 }}
            >
              {loading ? (
                <span className="hl-btn-spinner" aria-hidden="true" />
              ) : (
                <UserPlus size={15} aria-hidden="true" />
              )}
              <span>{loading ? 'Creating Account…' : 'Provision User Account'}</span>
            </button>
          </form>
        </section>

        {/* Right Column: Users Directory */}
        <UsersDirectory users={usersList} />
      </div>
    </div>
  );
};

export default Register;
