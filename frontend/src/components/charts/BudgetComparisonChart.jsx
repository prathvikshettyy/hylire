import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart2, Receipt } from 'lucide-react';

const BudgetComparisonChart = ({ projectCompData = [], onSelectProjectForSpend }) => {
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
          <BarChart2 size={18} style={{ color: 'var(--accent-color)' }} />
          Budget vs Spend Breakdown
        </h2>
        <Link to="/projects" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink)', textDecoration: 'none' }}>
          View all →
        </Link>
      </div>

      {projectCompData.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {projectCompData.map((p, idx) => {
            const allocated = Number(p.allocated) || 0;
            const spent = Number(p.spent) || 0;
            const spentPercent = allocated > 0 ? Math.min(100, Math.round((spent / allocated) * 100)) : 0;
            const remaining = Math.max(0, allocated - spent);
            const isOver = spent > allocated && allocated > 0;

            return (
              <div key={p.id || idx} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{p.name}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ color: isOver ? 'var(--danger)' : 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>
                      Spent: ₹{spent.toFixed(2)}L / <strong style={{ color: 'var(--text-primary)' }}>₹{allocated.toFixed(2)}L</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectProjectForSpend({
                          id: p.id,
                          name: p.name,
                          budget: p.rawAllocated,
                          spent: p.rawSpent
                        })
                      }
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '4px 8px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        backgroundColor: 'var(--soft)',
                        color: 'var(--ink)',
                        border: '1px solid var(--line)',
                        borderRadius: 4,
                        cursor: 'pointer'
                      }}
                    >
                      <Receipt size={12} />
                      <span>Breakdown</span>
                    </button>
                  </div>
                </div>

                {/* Dual Stacked Progress Bar */}
                <div
                  style={{
                    width: '100%',
                    height: 12,
                    background: 'var(--bg-subtle)',
                    borderRadius: 6,
                    border: '1px solid var(--line)',
                    overflow: 'hidden',
                    position: 'relative'
                  }}
                >
                  {isOver ? (
                    <div style={{ display: 'flex', width: '100%', height: '100%' }}>
                      <div style={{ width: '70%', height: '100%', backgroundColor: 'var(--info)' }} />
                      <div className="hazard-stripe" style={{ width: '30%', height: '100%' }} />
                    </div>
                  ) : (
                    <div
                      style={{
                        width: `${spentPercent}%`,
                        height: '100%',
                        backgroundColor: spentPercent > 85 ? 'var(--warning)' : 'var(--success)',
                        borderRadius: 5,
                        transition: 'width 0.8s ease-in-out'
                      }}
                    />
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                  <span>Utilised: {spentPercent}%</span>
                  <span>
                    {isOver
                      ? `Over budget by ₹${(spent - allocated).toFixed(2)}L`
                      : `Remaining: ₹${remaining.toFixed(2)}L`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 180,
            color: 'var(--text-dim)',
            textAlign: 'center',
            gap: 8
          }}
        >
          <BarChart2 size={36} style={{ opacity: 0.4 }} />
          <p style={{ fontSize: '0.85rem' }}>No projects available for budget breakdown graph.</p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Create a project in the Projects module to track expenditure.
          </p>
        </div>
      )}
    </div>
  );
};

export default BudgetComparisonChart;
