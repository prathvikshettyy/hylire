import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserPlus,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Key,
  Mail,
  User as UserIcon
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
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [lastCreated, setLastCreated] = useState(null);
  const [loading, setLoading] = useState(false);
  const [usersList, setUsersList] = useState([]);

  const isBuilder = Boolean(user && ADMIN_ROLES.includes(user.role));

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

    if (!email || !fullName || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    const result = await register(email, password, fullName, role);
    setLoading(false);

    if (result.success) {
      setLastCreated({ fullName, email, role, password });
      setSuccess(`Account for "${fullName}" (${role.toUpperCase()}) was created successfully!`);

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
      <div className="main-view" style={{ maxWidth: 640, margin: '60px auto', textAlign: 'center' }}>
        <div className="card" style={{ padding: 40, border: '1px solid var(--color-error)' }}>
          <ShieldAlert size={56} style={{ color: 'var(--color-error)', margin: '0 auto 16px' }} />
          <h2 style={{ fontSize: '1.6rem', marginBottom: 12, color: 'var(--text-primary)' }}>
            Access Restricted
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 24 }}>
            Only users with the <strong>Builder</strong> or <strong>Admin</strong> role are authorized to create and
            provision new user accounts in Hylire.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/')} style={{ padding: '10px 24px' }}>
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="main-view" style={{ maxWidth: 1100, margin: '0 auto', width: '100%' }}>
      {/* Header section */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 28
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <h1 className="header-title" style={{ margin: 0, fontSize: '1.9rem' }}>
              User Account Provisioning
            </h1>
            <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={14} /> Builder Authorized
            </span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
            Create and provision secure platform credentials for Engineers, Contractors, Workers, and Clients.
          </p>
        </div>
      </div>

      <div className="split-grid-register">
        {/* Left Column: Account Creation Form */}
        <div className="card" style={{ padding: 28 }}>
          <h2
            className="card-title"
            style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--primary-color)', marginBottom: 18 }}
          >
            <UserPlus size={20} />
            Create New Account
          </h2>

          {error && (
            <div
              style={{
                background: 'var(--color-error-bg)',
                color: 'var(--color-error)',
                padding: '12px 16px',
                borderRadius: '10px',
                fontSize: '0.85rem',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                border: '1px solid rgba(239, 68, 68, 0.2)'
              }}
            >
              <AlertTriangle size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          {success && lastCreated && (
            <div
              style={{
                background: 'var(--color-success-bg)',
                color: 'var(--color-success)',
                padding: '14px 18px',
                borderRadius: '10px',
                fontSize: '0.85rem',
                marginBottom: '20px',
                border: '1px solid rgba(16, 185, 129, 0.3)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, marginBottom: 6 }}>
                <CheckCircle2 size={16} />
                <span>{success}</span>
              </div>
              <div
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary)',
                  background: 'var(--bg-subtle)',
                  padding: '8px 12px',
                  borderRadius: 6,
                  marginTop: 8
                }}
              >
                <div>
                  <strong>Email:</strong> {lastCreated.email}
                </div>
                <div>
                  <strong>Role:</strong> {lastCreated.role}
                </div>
                <div>
                  <strong>Default Password:</strong> <code>{lastCreated.password}</code>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <UserIcon size={14} /> Full Name
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Michael Scott"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Mail size={14} /> Email Address
              </label>
              <input
                type="email"
                className="form-input"
                placeholder="e.g. michael@hylire.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label">System Role Assignment</label>
              <select className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 24 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Key size={14} /> Initial Password
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  onClick={() => setPassword('Pass@' + Math.floor(1000 + Math.random() * 9000))}
                  className="btn-secondary"
                  style={{ padding: '0 12px', fontSize: '0.75rem', whiteSpace: 'nowrap', borderRadius: 10 }}
                  title="Generate random password"
                >
                  Generate
                </button>
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 4, display: 'block' }}>
                User can change their password upon logging in.
              </span>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              disabled={loading}
            >
              <UserPlus size={16} />
              {loading ? 'Creating Account...' : 'Provision User Account'}
            </button>
          </form>
        </div>

        {/* Right Column: Existing System Users Directory */}
        <UsersDirectory users={usersList} />
      </div>
    </div>
  );
};

export default Register;
