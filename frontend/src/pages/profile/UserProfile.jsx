import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import AccountSettings from './AccountSettings';
import SecuritySettings from './SecuritySettings';

const UserProfile = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="main-view ops-view" style={{ maxWidth: 920 }}>
      <header className="ops-header">
        <div className="ops-header-copy">
          <span className="dash-eyebrow">Account &amp; Access</span>
          <h1 className="dash-title">User Profile</h1>
          <p className="dash-subtitle">
            Review your account identity, choose your interface theme, and inspect assigned role clearances.
          </p>
        </div>
      </header>

      <AccountSettings user={user} />
      <SecuritySettings role={user.role} />
    </div>
  );
};

export default UserProfile;
