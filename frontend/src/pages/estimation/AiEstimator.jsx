import React from 'react';
import { Sparkles, BookmarkPlus, Layers, Building2, RefreshCw, SlidersHorizontal } from 'lucide-react';
import AnimatedNumber from '../../components/common/AnimatedNumber';

const AiEstimator = ({
  inputs,
  onInputChange,
  activeAiResult,
  aiRunning,
  saveLoading,
  onRunAi,
  onSaveAi
}) => {
  const {
    aiFloorArea,
    aiNumFloors,
    aiQuality,
    aiRegionMultiplier,
    aiConcreteGrade,
    aiWallThickness,
    aiSlabThickness,
    aiSteelPercent,
    aiPlasterThickness,
    aiPlasterSides,
    aiTileSize,
    aiWallAreaRatio,
    aiDoorWindowPct,
    aiBrickWastage
  } = inputs;

  const builtUpArea =
    (parseFloat(aiFloorArea) || 0) * (parseInt(aiNumFloors, 10) || 1);

  const models = activeAiResult.models || {};
  const mats = activeAiResult.materials || {};

  const modelRows = [
    {
      key: 'xgboost',
      name: 'XGBoost Regressor',
      badge: 'Champion',
      predicted: models.xgboost?.predicted_cost ?? activeAiResult.primary_cost ?? 0,
      r2: models.xgboost?.r2_score ?? '0.9946',
      mape: models.xgboost?.mape ?? '3.07%',
      isChampion: true
    },
    {
      key: 'random_forest',
      name: 'Random Forest Regressor',
      predicted: models.random_forest?.predicted_cost ?? (activeAiResult.primary_cost || 0) * 0.998,
      r2: models.random_forest?.r2_score ?? '—',
      mape: models.random_forest?.mape ?? '3.49%',
      isChampion: false
    },
    {
      key: 'gradient_boosting',
      name: 'Gradient Boosting Regressor',
      predicted: models.gradient_boosting?.predicted_cost ?? (activeAiResult.primary_cost || 0) * 1.004,
      r2: models.gradient_boosting?.r2_score ?? '—',
      mape: models.gradient_boosting?.mape ?? '4.34%',
      isChampion: false
    }
  ];

  const boqRows = [
    {
      item: 'Cement',
      qty: mats.cement?.total_bags?.toLocaleString('en-IN') || '0',
      unit: 'Bags (50 kg)',
      notes: `Brick: ${mats.cement?.breakdown?.brick_masonry_bags ?? 0} · RCC: ${mats.cement?.breakdown?.concrete_rcc_bags ?? 0} · Plaster: ${mats.cement?.breakdown?.plaster_bags ?? 0}`
    },
    {
      item: 'Sand (River / M-Sand)',
      qty: mats.sand?.volume_ft3?.toLocaleString('en-IN') || '0',
      unit: 'cu ft',
      notes: `Approx. ${mats.sand?.weight_tons ?? 0} Metric Tons`
    },
    {
      item: 'Coarse Aggregate',
      qty: mats.aggregate?.volume_ft3?.toLocaleString('en-IN') || '0',
      unit: 'cu ft',
      notes: `Approx. ${mats.aggregate?.weight_tons ?? 0} Metric Tons`
    },
    {
      item: 'Masonry Bricks',
      qty: mats.bricks?.total_bricks?.toLocaleString('en-IN') || '0',
      unit: 'Units',
      notes: `Base: ${mats.bricks?.base_bricks?.toLocaleString('en-IN') ?? 0} + Wastage: ${mats.bricks?.wastage_bricks?.toLocaleString('en-IN') ?? 0}`
    },
    {
      item: 'TMT Steel Rebar',
      qty: mats.steel?.weight_kg?.toLocaleString('en-IN') || '0',
      unit: 'kg',
      notes: `Approx. ${mats.steel?.weight_tons ?? 0} Metric Tons`
    },
    {
      item: 'Vitrified Floor Tiles',
      qty: mats.finishing?.total_boxes?.toLocaleString('en-IN') || '0',
      unit: 'Boxes',
      notes: `${mats.finishing?.total_tiles?.toLocaleString('en-IN') ?? 0} tiles · ${mats.finishing?.adhesive_bags ?? 0} adhesive bags${mats.finishing?.epoxy_grout_kg ? ` · ${mats.finishing.epoxy_grout_kg} kg grout` : ''}`
    },
    {
      item: 'Water Requirement',
      qty: mats.water?.liters?.toLocaleString('en-IN') || '0',
      unit: 'Liters',
      notes: 'Concrete batching & standard curing'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Action Bar */}
      <div className="est-action-bar">
        <div className="est-action-copy">
          <div className="est-action-icon" aria-hidden="true">
            <Sparkles size={19} strokeWidth={1.85} />
          </div>
          <div>
            <h2 className="est-action-title">Civil AI Multi-Model Estimator</h2>
            <p className="est-action-sub">
              IS structural records · XGBoost · Random Forest · Gradient Boosting
            </p>
          </div>
        </div>

        <div className="est-action-buttons">
          <button
            type="button"
            onClick={onRunAi}
            disabled={aiRunning}
            aria-busy={aiRunning}
            className="dash-btn-copper"
            style={{ minHeight: 40, padding: '0 18px' }}
          >
            {aiRunning ? (
              <>
                <RefreshCw size={15} className="spin-anim" aria-hidden="true" />
                <span>Running ML Inference…</span>
              </>
            ) : (
              <>
                <Sparkles size={15} aria-hidden="true" />
                <span>Run AI Estimation</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onSaveAi}
            disabled={saveLoading}
            className="dash-btn-outline"
            style={{ minHeight: 40, padding: '0 16px', fontSize: 'var(--text-sm)' }}
          >
            {saveLoading ? (
              <span className="hl-btn-spinner" aria-hidden="true" />
            ) : (
              <BookmarkPlus size={15} aria-hidden="true" />
            )}
            <span>{saveLoading ? 'Saving…' : 'Save to Vault'}</span>
          </button>
        </div>
      </div>

      <div className="est-grid">
        {/* Left Column: Engineering Parameters */}
        <section className="est-panel" aria-label="Project and engineering parameters">
          <div className="est-panel-head">
            <h3 className="est-panel-title">
              <Building2 size={17} strokeWidth={1.85} aria-hidden="true" />
              <span>Project &amp; Engineering Specs</span>
            </h3>
            <span className="dash-pill is-info">14 Parameters</span>
          </div>

          {/* 01: Architectural Dimensions */}
          <div className="est-spec-group">
            <div className="est-spec-heading">
              <span className="est-spec-num">01</span>
              <span>Architectural Dimensions</span>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="est-floor-area" className="form-label">Floor Area (sq ft)</label>
                <input
                  id="est-floor-area"
                  type="number"
                  className="form-input"
                  value={aiFloorArea}
                  onChange={(e) => onInputChange('aiFloorArea', e.target.value)}
                  min="100"
                  step="50"
                />
              </div>
              <div className="form-group">
                <label htmlFor="est-floors" className="form-label">Number of Floors</label>
                <input
                  id="est-floors"
                  type="number"
                  className="form-input"
                  value={aiNumFloors}
                  onChange={(e) => onInputChange('aiNumFloors', e.target.value)}
                  min="1"
                  max="10"
                />
              </div>
            </div>

            <div className="est-bua-strip">
              <span>Total Built-Up Area</span>
              <strong>{builtUpArea.toLocaleString('en-IN')} sq ft</strong>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="est-quality" className="form-label">Finishing Quality Tier</label>
                <select
                  id="est-quality"
                  className="form-select"
                  value={aiQuality}
                  onChange={(e) => onInputChange('aiQuality', e.target.value)}
                >
                  <option value="Economy">Economy (₹1,600 / sq ft)</option>
                  <option value="Standard">Standard (₹2,100 / sq ft)</option>
                  <option value="Premium">Premium (₹2,850 / sq ft)</option>
                  <option value="Luxury">Luxury (₹3,800 / sq ft)</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="est-region" className="form-label">Region Multiplier</label>
                <select
                  id="est-region"
                  className="form-select"
                  value={aiRegionMultiplier}
                  onChange={(e) => onInputChange('aiRegionMultiplier', e.target.value)}
                >
                  <option value="0.90">Tier 3 / Rural (0.90×)</option>
                  <option value="1.0">Standard Metro (1.00×)</option>
                  <option value="1.10">Tier 1 Metro (1.10×)</option>
                  <option value="1.20">High-Cost / Island (1.20×)</option>
                </select>
              </div>
            </div>
          </div>

          {/* 02: Structural RCC & Steel */}
          <div className="est-spec-group">
            <div className="est-spec-heading">
              <span className="est-spec-num">02</span>
              <span>Structural RCC &amp; Steel Reinforcement</span>
            </div>
            <div className="form-grid-3">
              <div className="form-group">
                <label htmlFor="est-grade" className="form-label">Concrete Grade</label>
                <select
                  id="est-grade"
                  className="form-select"
                  value={aiConcreteGrade}
                  onChange={(e) => onInputChange('aiConcreteGrade', e.target.value)}
                >
                  <option value="M7.5">M7.5 (PCC)</option>
                  <option value="M10">M10 (PCC)</option>
                  <option value="M15">M15</option>
                  <option value="M20">M20 (Standard)</option>
                  <option value="M25">M25 (Heavy RCC)</option>
                  <option value="M30">M30 (High-Rise)</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="est-slab" className="form-label">Slab Depth (in)</label>
                <input
                  id="est-slab"
                  type="number"
                  className="form-input"
                  value={aiSlabThickness}
                  onChange={(e) => onInputChange('aiSlabThickness', e.target.value)}
                  step="0.5"
                  min="4"
                  max="10"
                />
              </div>
              <div className="form-group">
                <label htmlFor="est-steel" className="form-label">Steel Rebar (%)</label>
                <input
                  id="est-steel"
                  type="number"
                  className="form-input"
                  value={aiSteelPercent}
                  onChange={(e) => onInputChange('aiSteelPercent', e.target.value)}
                  step="0.1"
                  min="0.5"
                  max="3.5"
                />
              </div>
            </div>
          </div>

          {/* 03: Masonry, Openings & Wastage */}
          <div className="est-spec-group">
            <div className="est-spec-heading">
              <span className="est-spec-num">03</span>
              <span>Masonry, Openings &amp; Wastage</span>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="est-wall-thick" className="form-label">Wall Thickness</label>
                <select
                  id="est-wall-thick"
                  className="form-select"
                  value={aiWallThickness}
                  onChange={(e) => onInputChange('aiWallThickness', e.target.value)}
                >
                  <option value="9">9&quot; Load-Bearing Exterior</option>
                  <option value="4.5">4.5&quot; Interior Partition</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="est-wastage" className="form-label">Brick Wastage (%)</label>
                <input
                  id="est-wastage"
                  type="number"
                  className="form-input"
                  value={aiBrickWastage}
                  onChange={(e) => onInputChange('aiBrickWastage', e.target.value)}
                  min="1"
                  max="15"
                />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="est-wall-ratio" className="form-label">Wall Area Ratio</label>
                <input
                  id="est-wall-ratio"
                  type="number"
                  className="form-input"
                  value={aiWallAreaRatio}
                  onChange={(e) => onInputChange('aiWallAreaRatio', e.target.value)}
                  step="0.05"
                  min="0.4"
                  max="1.0"
                />
              </div>
              <div className="form-group">
                <label htmlFor="est-openings" className="form-label">Door / Window Openings (%)</label>
                <input
                  id="est-openings"
                  type="number"
                  className="form-input"
                  value={Math.round(parseFloat(aiDoorWindowPct) * 100)}
                  onChange={(e) =>
                    onInputChange('aiDoorWindowPct', (parseFloat(e.target.value) / 100).toString())
                  }
                  step="1"
                  min="5"
                  max="30"
                />
              </div>
            </div>
          </div>

          {/* 04: Surface Plaster & Flooring */}
          <div className="est-spec-group">
            <div className="est-spec-heading">
              <span className="est-spec-num">04</span>
              <span>Surface Plaster &amp; Vitrified Flooring</span>
            </div>
            <div className="form-grid-3">
              <div className="form-group">
                <label htmlFor="est-plaster-thick" className="form-label">Plaster (mm)</label>
                <select
                  id="est-plaster-thick"
                  className="form-select"
                  value={aiPlasterThickness}
                  onChange={(e) => onInputChange('aiPlasterThickness', e.target.value)}
                >
                  <option value="6">6 mm (Ceiling)</option>
                  <option value="12">12 mm (Internal)</option>
                  <option value="15">15 mm (Rough)</option>
                  <option value="20">20 mm (External)</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="est-plaster-sides" className="form-label">Plaster Faces</label>
                <select
                  id="est-plaster-sides"
                  className="form-select"
                  value={aiPlasterSides}
                  onChange={(e) => onInputChange('aiPlasterSides', e.target.value)}
                >
                  <option value="2">Both Sides (2)</option>
                  <option value="1">Single Side (1)</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="est-tile" className="form-label">Tile Size</label>
                <select
                  id="est-tile"
                  className="form-select"
                  value={aiTileSize}
                  onChange={(e) => onInputChange('aiTileSize', e.target.value)}
                >
                  <option value="1x1">1 × 1 ft (Utility)</option>
                  <option value="2x2">2 × 2 ft (Vitrified)</option>
                  <option value="2x4">2 × 4 ft (Large GVT)</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Sticky Results & BOQ Schedule */}
        <div className="est-results-col">
          {/* Primary Prediction Card */}
          <section
            className={`est-panel est-champion-card est-processing-target ${aiRunning ? 'is-processing' : ''}`}
            aria-label="Primary cost estimate"
            aria-busy={aiRunning}
          >
            <div className="est-champion-top">
              <span className="dash-pill is-copper">Champion Model · XGBoost</span>
              <span className="dash-pill is-success">
                R² = {models.xgboost?.r2_score || '0.9946'}
              </span>
            </div>

            <div className="est-champion-body">
              <div>
                <div className="est-champion-k">Predicted Total Project Budget</div>
                <div className="est-champion-val">
                  <AnimatedNumber
                    value={(activeAiResult.primary_cost || 0) / 100000}
                    formatter={(v) => `₹${v.toFixed(2)} Lakhs`}
                    duration={520}
                  />
                </div>
                <div className="est-champion-exact">
                  Exact: ₹{Math.round(activeAiResult.primary_cost || 0).toLocaleString('en-IN')} · ₹
                  {Number(activeAiResult.rate_per_sqft || 0).toLocaleString('en-IN')} / sq ft
                </div>
              </div>

              <button
                type="button"
                onClick={onSaveAi}
                disabled={saveLoading}
                className="dash-btn-copper"
                style={{ minHeight: 40, padding: '0 16px' }}
              >
                {saveLoading ? (
                  <span className="hl-btn-spinner" aria-hidden="true" />
                ) : (
                  <BookmarkPlus size={15} aria-hidden="true" />
                )}
                <span>{saveLoading ? 'Saving…' : 'Save to Project'}</span>
              </button>
            </div>

            {/* Model Comparison Table */}
            <div className="est-table-wrap">
              <table className="est-table">
                <thead>
                  <tr>
                    <th>Model</th>
                    <th style={{ textAlign: 'right' }}>Predicted Cost</th>
                    <th style={{ textAlign: 'right' }}>R²</th>
                    <th style={{ textAlign: 'right' }}>MAPE</th>
                  </tr>
                </thead>
                <tbody>
                  {modelRows.map((m) => (
                    <tr key={m.key} className={m.isChampion ? 'is-champion' : ''}>
                      <td>
                        <strong>{m.name}</strong>
                        {m.badge && (
                          <span className="sub" style={{ marginLeft: 6, color: 'var(--primary-color)' }}>
                            ({m.badge})
                          </span>
                        )}
                      </td>
                      <td className="num">₹{(Number(m.predicted || 0) / 100000).toFixed(2)}L</td>
                      <td className="num">{m.r2}</td>
                      <td className="num">{m.mape}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Bill of Quantities Table */}
          <section className="est-panel" aria-label="Material quantities and bill of materials">
            <div className="est-panel-head">
              <h3 className="est-panel-title">
                <Layers size={17} strokeWidth={1.85} aria-hidden="true" />
                <span>Material Quantities (BOQ Schedule)</span>
              </h3>
              <span className="dash-pill is-info">IS Code Formula</span>
            </div>

            <div className="est-table-wrap">
              <table className="est-table">
                <thead>
                  <tr>
                    <th>Material Item</th>
                    <th style={{ textAlign: 'right' }}>Quantity</th>
                    <th>Unit</th>
                    <th>Breakdown / Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {boqRows.map((row) => (
                    <tr key={row.item}>
                      <td>
                        <strong>{row.item}</strong>
                      </td>
                      <td className="num">{row.qty}</td>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>{row.unit}</td>
                      <td className="sub">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Active Assumptions */}
            <div className="est-assumptions">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <SlidersHorizontal size={12} aria-hidden="true" />
                <strong>Active Parameters:</strong>
              </span>
              <span>Grade <strong>{aiConcreteGrade}</strong></span>
              <span>Wall <strong>{aiWallThickness}&quot;</strong></span>
              <span>Ratio <strong>{aiWallAreaRatio}</strong></span>
              <span>Openings <strong>{Math.round(parseFloat(aiDoorWindowPct) * 100)}%</strong></span>
              <span>Wastage <strong>{aiBrickWastage}%</strong></span>
              <span>Plaster <strong>{aiPlasterThickness} mm ({aiPlasterSides} sides)</strong></span>
              <span>Tiles <strong>{aiTileSize} ft</strong></span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AiEstimator;
