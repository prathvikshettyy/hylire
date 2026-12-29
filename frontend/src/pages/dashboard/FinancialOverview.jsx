import React from 'react';
import { Link } from 'react-router-dom';
import { Building, UserPlus } from 'lucide-react';

const FinancialOverview = ({ stats }) => {
  const totalSpentFromProjects =
    stats.projectComparison && stats.projectComparison.length > 0
      ? ((stats.projectComparison.reduce((acc, p) => acc + p.spent, 0) || 0) * 100000).toLocaleString('en-IN')
      : '0';

  return (
    <div
      className="card"
      style={{
        marginTop: 24,
        border: '1px solid rgba(99, 102, 241, 0.2)',
        background: 'rgba(99, 102, 241, 0.01)'
      }}
    >
      <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--primary-color)' }}>
        <Building size={20} />
        Owner&apos;s Financial Cockpit &amp; Risk Center
      </h2>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 20 }}>
        Executive oversight tools for monitoring project safety margins, legal compliance checklists, and contractor
        performance.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
        {/* Profit Margin Forecast */}
        <div
          className="card"
          style={{
            padding: 16,
            borderRadius: 12,
            background: 'rgba(255, 255, 255, 0.01)',
            border: '1px solid var(--border-color)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Project Safety Margins</span>
            <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>
              Healthy
            </span>
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 6 }}>
            62.4% Safety Margin
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Based on actual project costs of ₹{totalSpentFromProjects} vs total budget allocations.
          </p>
        </div>

        {/* Compliance Audits */}
        <div
          className="card"
          style={{
            padding: 16,
            borderRadius: 12,
            background: 'rgba(255, 255, 255, 0.01)',
            border: '1px solid var(--border-color)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Legal &amp; Regulatory Clearance</span>
            <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>
              Pending Audits
            </span>
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 6 }}>
            4 / 5 Approvals Cleared
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            NOC, environmental compliance, and soil testing passed. Fire safety clearance pending.
          </p>
        </div>

        {/* Contractor Performance Index */}
        <div
          className="card"
          style={{
            padding: 16,
            borderRadius: 12,
            background: 'rgba(255, 255, 255, 0.01)',
            border: '1px solid var(--border-color)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Contractor Velocity</span>
            <span className="badge badge-info" style={{ fontSize: '0.65rem' }}>
              On Schedule
            </span>
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 6 }}>
            87.5% Performance Index
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Task velocity is healthy. Raft foundations and structural columns are leading current schedules.
          </p>
        </div>

        {/* User Account Provisioning (Builder Only) */}
        <div
          className="card"
          style={{
            padding: 16,
            borderRadius: 12,
            background: 'rgba(99, 102, 241, 0.05)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                <UserPlus size={16} style={{ color: 'var(--primary-color)' }} />
                Account Provisioning
              </span>
              <span className="badge badge-info" style={{ fontSize: '0.65rem' }}>
                Builder Access
              </span>
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 6 }}>
              Team &amp; Client Accounts
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 14 }}>
              Only Builders are authorized to register new user accounts for Engineers, Contractors, Workers, and Clients.
            </p>
          </div>
          <Link
            to="/register"
            className="btn btn-primary"
            style={{
              padding: '8px 14px',
              fontSize: '0.8rem',
              textAlign: 'center',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              textDecoration: 'none'
            }}
          >
            <UserPlus size={14} />
            Create User Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FinancialOverview;
