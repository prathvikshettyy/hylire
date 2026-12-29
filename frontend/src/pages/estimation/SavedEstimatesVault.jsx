import React from 'react';
import { FolderClock, Sparkles, Plus, Eye, Trash2, Layers, BrickWall } from 'lucide-react';

const SavedEstimatesVault = ({
  projects = [],
  projectId,
  onProjectChange,
  sites = [],
  siteId,
  onSiteChange,
  savedEstimates,
  onOpenAiTab,
  onLoadAiEstimate,
  onDeleteEstimate
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Vault Header Bar */}
      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h3 className="card-title" style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 10 }}>
              <FolderClock size={22} color="var(--primary-color)" /> Project Saved Estimations Vault
            </h3>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Repository of multi-model predictions, engineering material takeoffs, and project cost projections.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Active Project:</span>
              <select
                className="form-select"
                style={{ width: 'auto', minWidth: 170, height: 36, padding: '0 10px', fontSize: '0.85rem' }}
                value={projectId}
                onChange={(e) => onProjectChange(e.target.value)}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Site:</span>
              <select
                className="form-select"
                style={{ width: 'auto', minWidth: 170, height: 36, padding: '0 10px', fontSize: '0.85rem' }}
                value={siteId}
                onChange={(e) => onSiteChange(e.target.value)}
              >
                <option value="">All Sites</option>
                {sites
                  .filter((s) => !projectId || s.projectId === projectId)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Section 1: AI Multi-Model Estimations */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h4
            style={{
              fontSize: '1.05rem',
              fontWeight: 700,
              color: 'var(--primary-color)',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}
          >
            <Sparkles size={18} /> AI Multi-Model Estimations ({savedEstimates.aiEstimations?.length || 0})
          </h4>
          <button
            type="button"
            onClick={onOpenAiTab}
            className="btn btn-secondary"
            style={{ fontSize: '0.8rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Plus size={14} /> New AI Calculation
          </button>
        </div>

        {!savedEstimates.aiEstimations || savedEstimates.aiEstimations.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '36px 20px',
              background: 'var(--bg-subtle)',
              borderRadius: 14,
              border: '1px dashed var(--border-color)'
            }}
          >
            <Sparkles size={36} color="var(--text-dim)" style={{ marginBottom: 12, opacity: 0.7 }} />
            <h5 style={{ margin: '0 0 6px 0', fontSize: '1rem', color: 'var(--text-primary)' }}>
              No saved AI estimations for this project yet
            </h5>
            <p style={{ margin: '0 0 16px 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Compute multi-model predictions (XGBoost, Random Forest, Gradient Boosting) in the AI Estimator and click
              &quot;Save to Vault&quot;.
            </p>
            <button type="button" onClick={onOpenAiTab} className="btn btn-primary" style={{ fontSize: '0.85rem', padding: '8px 18px' }}>
              <Sparkles size={16} /> Open AI Estimator
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
            {savedEstimates.aiEstimations.map((a) => {
              const siteObj = sites.find((s) => s.id === (a.siteId || a.site_id));
              const costLakhs = (Number(a.primary_cost || 0) / 100000).toFixed(2);
              const area = a.input_summary?.built_up_area_sqft || 4000;
              const quality = a.input_summary?.quality || 'Standard';
              const grade = a.input_summary?.concrete_grade || 'M20';
              const dateStr = a.createdAt
                ? new Date(a.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                : 'Recent';

              return (
                <div
                  key={a.id}
                  style={{
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 14,
                    padding: 18,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 14,
                    transition: 'var(--transition-smooth)'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: 2 }}>{dateStr}</div>
                        <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--color-success)' }}>₹{costLakhs} Lakhs</div>
                      </div>
                      {siteObj && (
                        <span className="badge badge-info" style={{ fontSize: '0.72rem' }}>
                          📍 {siteObj.name}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                      <span className="badge" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', fontSize: '0.75rem' }}>
                        {area.toLocaleString()} sq ft
                      </span>
                      <span className="badge" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', fontSize: '0.75rem' }}>
                        {quality} Tier
                      </span>
                      <span className="badge" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', fontSize: '0.75rem' }}>
                        Grade {grade}
                      </span>
                    </div>

                    {a.models && (
                      <div
                        style={{
                          background: 'var(--bg-card)',
                          borderRadius: 10,
                          padding: '8px 12px',
                          border: '1px solid var(--border-color)',
                          fontSize: '0.75rem'
                        }}
                      >
                        <div style={{ color: 'var(--text-dim)', marginBottom: 4, fontWeight: 600 }}>Multi-Model Predictions:</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                          <span>
                            XGB: <strong style={{ color: 'var(--text-primary)' }}>₹{((a.models.xgboost?.predicted_cost || a.primary_cost) / 100000).toFixed(1)}L</strong>
                          </span>
                          <span>
                            RF: <strong style={{ color: 'var(--text-primary)' }}>₹{((a.models.random_forest?.predicted_cost || a.primary_cost) / 100000).toFixed(1)}L</strong>
                          </span>
                          <span>
                            GB: <strong style={{ color: 'var(--text-primary)' }}>₹{((a.models.gradient_boosting?.predicted_cost || a.primary_cost) / 100000).toFixed(1)}L</strong>
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 8, paddingTop: 10, borderTop: '1px solid var(--border-color)' }}>
                    <button
                      type="button"
                      onClick={() => onLoadAiEstimate(a)}
                      className="btn btn-primary"
                      style={{ flex: 1, padding: '8px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                    >
                      <Eye size={14} /> Load into Estimator
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEstimate('ai', a.id)}
                      className="btn btn-secondary"
                      style={{ padding: '8px 12px', borderRadius: 8, color: 'var(--color-error)' }}
                      title="Delete estimation record"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Materials & Structural Items */}
      {((savedEstimates.bricks && savedEstimates.bricks.length > 0) ||
        (savedEstimates.materials && savedEstimates.materials.length > 0)) && (
        <div className="card">
          <h4
            style={{
              fontSize: '1.05rem',
              fontWeight: 700,
              color: 'var(--accent-color)',
              margin: '0 0 16px 0',
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}
          >
            <Layers size={18} /> Structural Materials &amp; Engineering Takeoffs
          </h4>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14 }}>
            {(savedEstimates.bricks || []).map((b) => (
              <div
                key={b.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 16px',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 10,
                  fontSize: '0.85rem'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <BrickWall size={15} color="var(--primary-color)" />
                    <span>{b.bricksNeeded?.toLocaleString()} bricks</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-success)', fontWeight: 600, marginTop: 2 }}>
                    ₹{Number(b.totalEstimatedCost || b.totalCost || 0).toLocaleString()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteEstimate('brick', b.id)}
                  className="btn-secondary"
                  style={{ padding: 6, borderRadius: 8, color: 'var(--color-error)' }}
                  title="Delete item"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}

            {(savedEstimates.materials || []).map((m) => (
              <div
                key={m.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 16px',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 10,
                  fontSize: '0.85rem'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Layers size={15} color="var(--accent-color)" />
                    <span>{m.name}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: 2 }}>
                    {m.quantity} {m.unit} •{' '}
                    <strong style={{ color: 'var(--color-success)' }}>₹{Number(m.totalCost || 0).toLocaleString()}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteEstimate('material', m.id)}
                  className="btn-secondary"
                  style={{ padding: 6, borderRadius: 8, color: 'var(--color-error)' }}
                  title="Delete item"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SavedEstimatesVault;
