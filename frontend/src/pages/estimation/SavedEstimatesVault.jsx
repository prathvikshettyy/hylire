import React, { useState, useMemo } from 'react';
import {
  FolderClock,
  Sparkles,
  Plus,
  Eye,
  Trash2,
  Layers,
  BrickWall,
  Search,
  X,
  MapPin
} from 'lucide-react';

const TYPE_TABS = [
  { key: 'all', label: 'All' },
  { key: 'ai', label: 'AI Estimates' },
  { key: 'bricks', label: 'Bricks' },
  { key: 'materials', label: 'Materials' }
];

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
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const aiList = savedEstimates.aiEstimations || [];
  const bricksList = savedEstimates.bricks || [];
  const materialsList = savedEstimates.materials || [];

  const counts = {
    all: aiList.length + bricksList.length + materialsList.length,
    ai: aiList.length,
    bricks: bricksList.length,
    materials: materialsList.length
  };

  const getSiteName = (sId) => {
    const found = sites.find((s) => s.id === sId);
    return found ? found.name : '';
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredAi = useMemo(() => {
    if (typeFilter !== 'all' && typeFilter !== 'ai') return [];
    if (!q) return aiList;
    return aiList.filter((a) => {
      const siteName = getSiteName(a.siteId || a.site_id);
      const quality = a.input_summary?.quality || '';
      const grade = a.input_summary?.concrete_grade || '';
      return (
        siteName.toLowerCase().includes(q) ||
        quality.toLowerCase().includes(q) ||
        grade.toLowerCase().includes(q)
      );
    });
  }, [aiList, q, typeFilter, sites]);

  const filteredBricks = useMemo(() => {
    if (typeFilter !== 'all' && typeFilter !== 'bricks') return [];
    if (!q) return bricksList;
    return bricksList.filter((b) =>
      String(b.wallType || 'brick').toLowerCase().includes(q)
    );
  }, [bricksList, q, typeFilter]);

  const filteredMaterials = useMemo(() => {
    if (typeFilter !== 'all' && typeFilter !== 'materials') return [];
    if (!q) return materialsList;
    return materialsList.filter((m) =>
      String(m.name || m.materialName || '').toLowerCase().includes(q)
    );
  }, [materialsList, q, typeFilter]);

  const clearFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
  };

  const hasTakeoffs = filteredBricks.length > 0 || filteredMaterials.length > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Vault Filter & Search Toolbar */}
      <div className="ops-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', flex: '1 1 320px', minWidth: 0 }}>
          <div className="ops-search-wrap" style={{ maxWidth: 280 }}>
            <Search size={15} className="ops-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="ops-search-input"
              placeholder="Search tier, grade, site, material..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search saved estimates"
            />
            {searchQuery && (
              <button
                type="button"
                className="ops-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <select
            className="ops-select-compact"
            value={projectId}
            onChange={(e) => onProjectChange(e.target.value)}
            aria-label="Filter vault by project"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            className="ops-select-compact"
            value={siteId}
            onChange={(e) => onSiteChange(e.target.value)}
            aria-label="Filter vault by site"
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

        <div className="ops-filters">
          <div className="ops-filter-tabs" role="tablist" aria-label="Filter estimates by type">
            {TYPE_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={typeFilter === tab.key}
                className={`ops-filter-tab ${typeFilter === tab.key ? 'is-active' : ''}`}
                onClick={() => setTypeFilter(tab.key)}
              >
                <span>{tab.label}</span>
                <span className="ops-filter-count">{counts[tab.key]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Section 1: AI Multi-Model Estimations */}
      {(typeFilter === 'all' || typeFilter === 'ai') && (
        <section className="est-panel" aria-label="Saved AI estimations">
          <div className="est-panel-head">
            <h3 className="est-panel-title">
              <Sparkles size={17} strokeWidth={1.85} aria-hidden="true" />
              <span>AI Multi-Model Estimations ({filteredAi.length})</span>
            </h3>
            <button type="button" onClick={onOpenAiTab} className="dash-btn-outline">
              <Plus size={13} strokeWidth={2} aria-hidden="true" />
              <span>New Estimate</span>
            </button>
          </div>

          {filteredAi.length === 0 ? (
            <div className="dash-empty">
              <FolderClock size={30} strokeWidth={1.5} aria-hidden="true" />
              <p className="dash-empty-title">
                {aiList.length === 0
                  ? 'No saved AI estimations for this project'
                  : 'No matching AI estimations'}
              </p>
              <p className="dash-empty-desc">
                {aiList.length === 0
                  ? 'Run an estimate in the AI Estimator and select Save to Vault to archive it here.'
                  : 'Try adjusting your search query or clearing active filters.'}
              </p>
              {aiList.length === 0 ? (
                <button type="button" onClick={onOpenAiTab} className="dash-btn-copper" style={{ marginTop: 6 }}>
                  <Sparkles size={14} aria-hidden="true" />
                  <span>Open AI Estimator</span>
                </button>
              ) : (
                <button type="button" onClick={clearFilters} className="dash-btn-outline" style={{ marginTop: 6 }}>
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="est-vault-grid">
              {filteredAi.map((a) => {
                const siteName = getSiteName(a.siteId || a.site_id);
                const costLakhs = (Number(a.primary_cost || 0) / 100000).toFixed(2);
                const area = a.input_summary?.built_up_area_sqft;
                const quality = a.input_summary?.quality || 'Standard';
                const grade = a.input_summary?.concrete_grade || 'M20';
                const dateStr = a.createdAt
                  ? new Date(a.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    })
                  : 'Recent';

                return (
                  <article key={a.id} className="est-vault-card">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                        <div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 2 }}>
                            {dateStr}
                          </div>
                          <div className="est-vault-cost">₹{costLakhs} Lakhs</div>
                        </div>
                        {siteName && (
                          <span className="dash-pill is-info" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <MapPin size={10} aria-hidden="true" />
                            <span>{siteName}</span>
                          </span>
                        )}
                      </div>

                      <div className="est-vault-chips">
                        {area && (
                          <span className="est-vault-chip">{Number(area).toLocaleString('en-IN')} sq ft</span>
                        )}
                        <span className="est-vault-chip">{quality} Tier</span>
                        <span className="est-vault-chip">Grade {grade}</span>
                      </div>

                      {a.models && (
                        <div className="est-vault-models">
                          <div>
                            <span>XGBoost</span>
                            <strong>₹{((a.models.xgboost?.predicted_cost || a.primary_cost) / 100000).toFixed(1)}L</strong>
                          </div>
                          <div>
                            <span>Random Forest</span>
                            <strong>₹{((a.models.random_forest?.predicted_cost || a.primary_cost) / 100000).toFixed(1)}L</strong>
                          </div>
                          <div>
                            <span>Grad. Boost</span>
                            <strong>₹{((a.models.gradient_boosting?.predicted_cost || a.primary_cost) / 100000).toFixed(1)}L</strong>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="est-vault-actions">
                      <button
                        type="button"
                        onClick={() => onLoadAiEstimate(a)}
                        className="dash-btn-copper"
                        style={{ flex: 1, minHeight: 36, fontSize: 'var(--text-xs)' }}
                      >
                        <Eye size={13} aria-hidden="true" />
                        <span>Load into Estimator</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEstimate('ai', a.id)}
                        className="ops-btn-danger-ghost"
                        style={{ minHeight: 36, padding: '0 10px' }}
                        title="Delete estimation record"
                        aria-label="Delete estimation record"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Section 2: Structural Materials & Brick Takeoffs Table */}
      {(typeFilter === 'all' || typeFilter === 'bricks' || typeFilter === 'materials') && hasTakeoffs && (
        <section className="est-panel" aria-label="Structural materials and takeoffs">
          <div className="est-panel-head">
            <h3 className="est-panel-title">
              <Layers size={17} strokeWidth={1.85} aria-hidden="true" />
              <span>Structural Materials &amp; Takeoffs</span>
            </h3>
            <span className="dash-pill is-info">
              {filteredBricks.length + filteredMaterials.length} Items
            </span>
          </div>

          <div className="est-table-wrap">
            <table className="est-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Item / Quantity</th>
                  <th style={{ textAlign: 'right' }}>Estimated Cost</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredBricks.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <span className="dash-pill is-copper" style={{ gap: 4 }}>
                        <BrickWall size={11} aria-hidden="true" /> Brick
                      </span>
                    </td>
                    <td>
                      <strong>
                        {(b.bricksNeeded || b.totalBricks || 0).toLocaleString('en-IN')} bricks
                      </strong>
                      {b.wallType && <div className="sub">{b.wallType}</div>}
                    </td>
                    <td className="num">
                      ₹{Number(b.totalEstimatedCost || b.totalCost || 0).toLocaleString('en-IN')}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => onDeleteEstimate('brick', b.id)}
                        className="ops-btn-danger-ghost"
                        style={{ padding: '4px 8px' }}
                        title="Delete item"
                        aria-label="Delete brick estimate"
                      >
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredMaterials.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <span className="dash-pill is-info" style={{ gap: 4 }}>
                        <Layers size={11} aria-hidden="true" /> Material
                      </span>
                    </td>
                    <td>
                      <strong>{m.name || m.materialName || 'Material'}</strong>
                      <div className="sub">
                        {m.quantity} {m.unit}
                      </div>
                    </td>
                    <td className="num">₹{Number(m.totalCost || 0).toLocaleString('en-IN')}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => onDeleteEstimate('material', m.id)}
                        className="ops-btn-danger-ghost"
                        style={{ padding: '4px 8px' }}
                        title="Delete item"
                        aria-label="Delete material estimate"
                      >
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {(typeFilter === 'bricks' || typeFilter === 'materials') && !hasTakeoffs && (
        <div className="ops-empty">
          <Layers size={30} strokeWidth={1.5} aria-hidden="true" />
          <h3 className="ops-empty-title">No {typeFilter === 'bricks' ? 'brick' : 'material'} records found</h3>
          <p className="ops-empty-desc">
            {q ? 'Try clearing your search query.' : 'No saved takeoff entries exist for the current project selection.'}
          </p>
          {q && (
            <button type="button" onClick={clearFilters} className="dash-btn-outline">
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default SavedEstimatesVault;
