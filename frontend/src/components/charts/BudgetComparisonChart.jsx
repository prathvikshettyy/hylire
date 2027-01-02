import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Receipt, ArrowRight } from 'lucide-react';

const ProjectMiniPie = ({ name, allocated, spent, spentPercent, isOver }) => {
  const radius = 26;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const clampedFraction = Math.min(1, Math.max(0, allocated > 0 ? spent / allocated : 0));
  const dashLen = clampedFraction * circumference;
  const color = isOver
    ? 'var(--color-error)'
    : spentPercent > 85
      ? 'var(--color-warning)'
      : 'var(--color-success)';
  const remaining = Math.max(0, allocated - spent);
  const label = isOver
    ? `${name}: Over budget by ₹${(spent - allocated).toFixed(2)}L (${Math.round((spent / Math.max(1, allocated)) * 100)}%)`
    : `${name}: ₹${spent.toFixed(2)}L spent (${spentPercent}%), ₹${remaining.toFixed(2)}L remaining`;

  return (
    <div className="dash-row-pie" title={label}>
      <svg
        viewBox="0 0 68 68"
        className="dash-row-pie-svg"
        role="img"
        aria-label={label}
      >
        <circle
          cx="34"
          cy="34"
          r={radius}
          fill="none"
          stroke="var(--grid-line)"
          strokeWidth={strokeWidth}
        />
        {clampedFraction > 0 && (
          <g transform="rotate(-90 34 34)">
            <circle
              cx="34"
              cy="34"
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              strokeLinecap={clampedFraction >= 0.99 ? 'butt' : 'round'}
              strokeDasharray={`${dashLen} ${circumference}`}
              className="motion-pie-segment"
            />
          </g>
        )}
        <text
          x="34"
          y="38"
          textAnchor="middle"
          fill={isOver ? 'var(--color-error)' : 'var(--text-primary)'}
          fontSize="13"
          fontWeight="700"
          className="dash-pie-center-value"
        >
          {isOver && allocated > 0 ? `${Math.round((spent / allocated) * 100)}%` : `${spentPercent}%`}
        </text>
      </svg>
    </div>
  );
};

const BudgetComparisonChart = ({ projectCompData = [], onSelectProjectForSpend }) => {
  const hasProjects = Array.isArray(projectCompData) && projectCompData.length > 0;

  return (
    <section className="dash-panel" aria-label="Project budget comparison">
      <div className="dash-panel-header">
        <div className="dash-panel-heading">
          <h2 className="dash-panel-title">
            <BarChart3 size={18} strokeWidth={1.85} aria-hidden="true" />
            Project Budget Comparison
          </h2>
          <p className="dash-panel-subtitle">Allocated budget vs. recorded expenditure (₹ Lakhs)</p>
        </div>
        <Link to="/projects" className="dash-panel-link">
          <span>View all</span>
          <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      {hasProjects ? (
        <>
          <div className="dash-legend" aria-hidden="true">
            <span className="dash-legend-item">
              <span className="dash-legend-swatch" style={{ background: 'var(--color-success)' }} />
              On track (&lt;85%)
            </span>
            <span className="dash-legend-item">
              <span className="dash-legend-swatch" style={{ background: 'var(--color-warning)' }} />
              High (85–100%)
            </span>
            <span className="dash-legend-item">
              <span className="dash-legend-swatch" style={{ background: 'var(--color-error)' }} />
              Over budget
            </span>
          </div>

          <div className="dash-budget-list">
            {projectCompData.map((p, idx) => {
              const allocated = Number(p.allocated) || 0;
              const spent = Number(p.spent) || 0;
              const spentPercent = allocated > 0 ? Math.min(100, Math.round((spent / allocated) * 100)) : 0;
              const remaining = Math.max(0, allocated - spent);
              const isOver = spent > allocated && allocated > 0;

              return (
                <div key={p.id || idx} className="dash-budget-row dash-budget-row-split">
                  <ProjectMiniPie
                    name={p.name || `Project ${idx + 1}`}
                    allocated={allocated}
                    spent={spent}
                    spentPercent={spentPercent}
                    isOver={isOver}
                  />

                  <div className="dash-budget-row-content">
                    <div className="dash-budget-row-top">
                      <span className="dash-budget-name" title={p.name}>
                        {p.name}
                      </span>
                      <div className="dash-budget-actions">
                        <span className={`dash-budget-figure ${isOver ? 'is-danger' : ''}`}>
                          ₹{spent.toFixed(2)}L / <strong>₹{allocated.toFixed(2)}L</strong>
                        </span>
                        <button
                          type="button"
                          className="dash-btn-outline"
                          onClick={() =>
                            onSelectProjectForSpend({
                              id: p.id,
                              name: p.name,
                              budget: p.rawAllocated,
                              spent: p.rawSpent
                            })
                          }
                        >
                          <Receipt size={12} strokeWidth={1.9} aria-hidden="true" />
                          <span>Breakdown</span>
                        </button>
                      </div>
                    </div>

                    {/* Utilization Bar */}
                    <div className="dash-progress-track is-md" aria-hidden="true">
                      {isOver ? (
                        <div style={{ display: 'flex', width: '100%', height: '100%' }}>
                          <div style={{ width: '70%', height: '100%', backgroundColor: 'var(--color-info)' }} />
                          <div className="hazard-stripe" style={{ width: '30%', height: '100%' }} />
                        </div>
                      ) : (
                        <div
                          className={`dash-progress-fill ${spentPercent > 85 ? 'is-warning' : 'is-success'}`}
                          style={{ width: `${spentPercent}%` }}
                        />
                      )}
                    </div>

                    <div className="dash-budget-row-foot">
                      <span>Utilised: {spentPercent}%</span>
                      <span className={isOver ? 'is-danger' : ''}>
                        {isOver
                          ? `Over budget by ₹${(spent - allocated).toFixed(2)}L`
                          : `Remaining: ₹${remaining.toFixed(2)}L`}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="dash-empty">
          <BarChart3 size={28} strokeWidth={1.5} aria-hidden="true" />
          <p className="dash-empty-title">No project budgets available</p>
          <p className="dash-empty-desc">
            Create a project in the Projects module to compare budgets and expenditure.
          </p>
        </div>
      )}
    </section>
  );
};

export default BudgetComparisonChart;
