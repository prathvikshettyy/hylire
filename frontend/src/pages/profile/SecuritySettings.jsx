import React from 'react';
import { Lock, CheckCircle2, Info } from 'lucide-react';
import { ROLE_CAPABILITIES } from '../../utils/constants';

const SecuritySettings = ({ role }) => {
  const capabilities = ROLE_CAPABILITIES[role] || ['Standard platform reader access.'];

  return (
    <section className="usr-panel" aria-label="Security settings and role clearances">
      <div className="est-panel-head">
        <h3 className="est-panel-title">
          <Lock size={17} strokeWidth={1.85} aria-hidden="true" />
          <span>Role Permissions &amp; Security</span>
        </h3>
        <span className="dash-pill is-info" style={{ textTransform: 'capitalize' }}>
          {role}
        </span>
      </div>

      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', margin: 0 }}>
        Your account holds the <strong style={{ color: 'var(--text-primary)', textTransform: 'capitalize' }}>{role}</strong>{' '}
        credential set. Below are the actions authorized for your role inside Hylire:
      </p>

      <div className="prof-cap-list">
        {capabilities.map((cap, idx) => (
          <div key={idx} className="prof-cap-item">
            <CheckCircle2 size={15} strokeWidth={2} aria-hidden="true" />
            <span>{cap}</span>
          </div>
        ))}
      </div>

      <div className="auth-notice" style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
        <Info size={15} style={{ color: 'var(--primary-color)', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
        <span>
          Account credentials and role changes are managed centrally by authorized <strong>Builder</strong> or{' '}
          <strong>Admin</strong> accounts. Contact your administrator if you need a password reset or role update.
        </span>
      </div>
    </section>
  );
};

export default SecuritySettings;
