import React from 'react';
import { Users, ShieldAlert } from 'lucide-react';

const TeamMembers = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="card">
        <h3 className="card-title" style={{ fontSize: '1rem' }}>
          <Users size={16} /> Channel Members
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-success)' }} />
            <span style={{ fontSize: '0.85rem' }}>John Builder (Admin)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-success)' }} />
            <span style={{ fontSize: '0.85rem' }}>Sarah Engineer (Supervisor)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-success)' }} />
            <span style={{ fontSize: '0.85rem' }}>Mark Contractor</span>
          </div>
        </div>
      </div>

      <div
        className="card"
        style={{ background: 'rgba(245, 158, 11, 0.02)', border: '1px solid rgba(245, 158, 11, 0.12)' }}
      >
        <h3 className="card-title" style={{ fontSize: '1rem', color: 'var(--color-warning)' }}>
          <ShieldAlert size={16} /> Safety Regulations
        </h3>
        <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)', lineHeight: 1.45, marginTop: 8 }}>
          All team members must post daily clearance updates before starting structural concreting or brickwork. Wear
          high-visibility vests at all active locations.
        </p>
      </div>
    </div>
  );
};

export default TeamMembers;
