import React from 'react';
import { Lock, CheckCircle } from 'lucide-react';
import { ROLE_CAPABILITIES } from '../../utils/constants';

const SecuritySettings = ({ role }) => {
  const capabilities = ROLE_CAPABILITIES[role] || ['Standard platform reader access.'];

  return (
    <div className="card">
      <h3 className="card-title" style={{ color: 'var(--primary-color)' }}>
        <Lock size={18} /> System Clearances & Permissions
      </h3>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 20 }}>
        Your account is assigned the <strong>{role}</strong> credential set. Below are your cleared activities within
        the Hylire portal:
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {capabilities.map((cap, idx) => (
          <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <CheckCircle size={16} style={{ color: 'var(--color-success)', marginTop: 2, flexShrink: 0 }} />
            <span style={{ fontSize: '0.875rem', lineHeight: 1.45, color: 'var(--text-secondary)' }}>{cap}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SecuritySettings;
