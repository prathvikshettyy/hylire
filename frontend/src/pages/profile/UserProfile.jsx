import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import AccountSettings from './AccountSettings';
import SecuritySettings from './SecuritySettings';

const UserProfile = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="main-view" style={{ maxWidth: 840, margin: '0 auto', width: '100%' }}>
      <div>
        <h1 className="header-title" style={{ fontSize: '2rem' }}>
          User Profile
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Configure account preferences, theme modes, and verify security clearances
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 24 }}>
        <AccountSettings user={user} />
        <SecuritySettings role={user.role} />
      </div>
    </div>
  );
};

export default UserProfile;
