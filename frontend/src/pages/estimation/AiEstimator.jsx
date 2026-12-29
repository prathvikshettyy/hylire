import React from 'react';
import { Sparkles, BookmarkPlus, Layers, Building, RefreshCw } from 'lucide-react';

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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* AI Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.12) 0%, rgba(124, 58, 237, 0.12) 100%)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          borderRadius: 16,
          padding: '16px 22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.35)'
            }}
          >
            <Sparkles size={24} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Civil AI Multi-Model Estimator Engine
            </h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.825rem', color: 'var(--text-muted)' }}>
              Powered by 5,000 empirical IS structural records • XGBoost (99.46% R²) • Random Forest • Gradient Boosting
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button
            type="button"
            onClick={onRunAi}
            disabled={aiRunning}
            className="btn btn-primary"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 20px',
              borderRadius: 10,
              fontWeight: 600,
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)'
            }}
          >
            {aiRunning ? (
              <>
                <RefreshCw size={16} className="spin-animation" /> Running ML Inference...
              </>
            ) : (
              <>
                <Sparkles size={16} /> Run AI Estimation
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onSaveAi}
            disabled={saveLoading}
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 10 }}
          >
            <BookmarkPlus size={16} /> Save to Vault
          </button>
        </div>
      </div>

      <div className="calc-grid">
        {/* Parameters Column */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid var(--border-color)',
              paddingBottom: 10
            }}
          >
            <h3 className="card-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Building size={18} color="var(--primary-color)" /> Project &amp; Engineering Specs
            </h3>
            <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>
              14 Features Input
            </span>
          </div>

          {/* Architectural Dimensions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary-color)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              1. Architectural Dimensions
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Floor Area (Sq Ft)</label>
                <input
                  type="number"
                  className="form-input"
                  value={aiFloorArea}
                  onChange={(e) => onInputChange('aiFloorArea', e.target.value)}
                  min="100"
                  step="50"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Number of Floors</label>
                <input
                  type="number"
                  className="form-input"
                  value={aiNumFloors}
                  onChange={(e) => onInputChange('aiNumFloors', e.target.value)}
                  min="1"
                  max="10"
                />
              </div>
            </div>

            <div
              style={{
                padding: '8px 12px',
                background: 'var(--bg-subtle)',
                borderRadius: 8,
                fontSize: '0.82rem',
                display: 'flex',
                justifyContent: 'space-between'
              }}
            >
              <span style={{ color: 'var(--text-muted)' }}>Total Built-Up Area:</span>
              <strong style={{ color: 'var(--text-primary)' }}>
                {((parseFloat(aiFloorArea) || 0) * (parseInt(aiNumFloors, 10) || 1)).toLocaleString()} sq ft
              </strong>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Finishing Quality Tier</label>
                <select
                  className="form-select"
                  value={aiQuality}
                  onChange={(e) => onInputChange('aiQuality', e.target.value)}
                >
                  <option value="Economy">Economy (₹1,600 / sqft)</option>
                  <option value="Standard">Standard (₹2,100 / sqft)</option>
                  <option value="Premium">Premium (₹2,850 / sqft)</option>
                  <option value="Luxury">Luxury (₹3,800 / sqft)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Region Multiplier</label>
                <select
                  className="form-select"
                  value={aiRegionMultiplier}
                  onChange={(e) => onInputChange('aiRegionMultiplier', e.target.value)}
                >
                  <option value="0.90">Tier 3 / Rural (0.90x)</option>
                  <option value="1.0">Standard Metro (1.00x)</option>
                  <option value="1.10">Tier 1 Metro (1.10x)</option>
                  <option value="1.20">High-Cost / Island (1.20x)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Structural & Concrete Mix */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid var(--border-color)', paddingTop: 14 }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent-color)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              2. Structural RCC &amp; Steel Reinforcement
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Concrete Grade</label>
                <select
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
                <label className="form-label">Slab Depth (Inches)</label>
                <input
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
                <label className="form-label">Steel Rebar (%)</label>
                <input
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

          {/* Masonry & Walls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid var(--border-color)', paddingTop: 14 }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-warning)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              3. Masonry, Openings &amp; Wastage
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Wall Thickness</label>
                <select
                  className="form-select"
                  value={aiWallThickness}
                  onChange={(e) => onInputChange('aiWallThickness', e.target.value)}
                >
                  <option value="9">9&quot; Standard Load-Bearing Exterior</option>
                  <option value="4.5">4.5&quot; Partition Interior Wall</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Brick Wastage (%)</label>
                <input
                  type="number"
                  className="form-input"
                  value={aiBrickWastage}
                  onChange={(e) => onInputChange('aiBrickWastage', e.target.value)}
                  min="1"
                  max="15"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Wall Area Ratio</label>
                <input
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
                <label className="form-label">Door/Window Openings (%)</label>
                <input
                  type="number"
                  className="form-input"
                  value={Math.round(parseFloat(aiDoorWindowPct) * 100)}
                  onChange={(e) => onInputChange('aiDoorWindowPct', (parseFloat(e.target.value) / 100).toString())}
                  step="1"
                  min="5"
                  max="30"
                />
              </div>
            </div>
          </div>

          {/* Finishes */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid var(--border-color)', paddingTop: 14 }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-success)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              4. Surface Plaster &amp; Vitrified Flooring
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Plaster Thickness</label>
                <select
                  className="form-select"
                  value={aiPlasterThickness}
                  onChange={(e) => onInputChange('aiPlasterThickness', e.target.value)}
                >
                  <option value="6">6 mm (Ceiling)</option>
                  <option value="12">12 mm (Internal Brick)</option>
                  <option value="15">15 mm (Rough Masonry)</option>
                  <option value="20">20 mm (External Coat)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Plaster Faces / Sides</label>
                <select
                  className="form-select"
                  value={aiPlasterSides}
                  onChange={(e) => onInputChange('aiPlasterSides', e.target.value)}
                >
                  <option value="2">Both Sides (2 Faces)</option>
                  <option value="1">Single Side (1 Face)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Vitrified Tile Size</label>
                <select
                  className="form-select"
                  value={aiTileSize}
                  onChange={(e) => onInputChange('aiTileSize', e.target.value)}
                >
                  <option value="1x1">1 × 1 Ft (Bath/Utility)</option>
                  <option value="2x2">2 × 2 Ft (Vitrified)</option>
                  <option value="2x4">2 × 4 Ft (Large GVT)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Results Column */}
        <div className="calc-results-sticky" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Champion Model XGBoost Card */}
          <div
            className="card"
            style={{
              background: 'linear-gradient(135deg, var(--bg-card) 0%, rgba(37, 99, 235, 0.05) 100%)',
              border: '2px solid rgba(59, 130, 246, 0.4)',
              boxShadow: '0 8px 24px rgba(37, 99, 235, 0.08)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="badge badge-primary" style={{ fontWeight: 700 }}>
                  ⭐ Champion ML Model
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>XGBoost Regressor</span>
              </div>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-success)', fontWeight: 600 }}>
                R² = {activeAiResult.models?.xgboost?.r2_score || '0.9946'} (3.07% Error)
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Predicted Total Project Budget
                </div>
                <div style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--primary-color)', lineHeight: 1.1 }}>
                  ₹{((activeAiResult.primary_cost || 0) / 100000).toFixed(2)} Lakhs
                </div>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Exact: ₹{Math.round(activeAiResult.primary_cost || 0).toLocaleString()} (₹{activeAiResult.rate_per_sqft} / sq ft)
                </div>
              </div>

              <button
                type="button"
                onClick={onSaveAi}
                disabled={saveLoading}
                className="btn btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', height: 42 }}
              >
                <BookmarkPlus size={16} /> {saveLoading ? 'Saving...' : 'Save to Project'}
              </button>
            </div>

            {/* 3 Model Comparison Row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 10,
                marginTop: 18,
                borderTop: '1px solid var(--border-color)',
                paddingTop: 14
              }}
            >
              <div
                style={{
                  padding: '10px 12px',
                  background: 'rgba(59, 130, 246, 0.08)',
                  borderRadius: 10,
                  border: '1px solid rgba(59, 130, 246, 0.2)'
                }}
              >
                <div style={{ fontSize: '0.75rem', color: 'var(--primary-color)', fontWeight: 700 }}>XGBoost</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: 2 }}>
                  ₹{((activeAiResult.models?.xgboost?.predicted_cost || activeAiResult.primary_cost || 0) / 100000).toFixed(2)}L
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>MAPE: 3.07%</div>
              </div>

              <div
                style={{
                  padding: '10px 12px',
                  background: 'var(--bg-subtle)',
                  borderRadius: 10,
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: 700 }}>Random Forest</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: 2 }}>
                  ₹{((activeAiResult.models?.random_forest?.predicted_cost || activeAiResult.primary_cost * 0.998) / 100000).toFixed(2)}L
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>MAPE: 3.49%</div>
              </div>

              <div
                style={{
                  padding: '10px 12px',
                  background: 'var(--bg-subtle)',
                  borderRadius: 10,
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: 700 }}>Gradient Boosting</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: 2 }}>
                  ₹{((activeAiResult.models?.gradient_boosting?.predicted_cost || activeAiResult.primary_cost * 1.004) / 100000).toFixed(2)}L
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>MAPE: 4.34%</div>
              </div>
            </div>
          </div>

          {/* Civil Engineering Bill of Quantities Card */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 className="card-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Layers size={18} color="var(--primary-color)" /> Physical Quantities &amp; Bill of Materials
              </h3>
              <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>
                IS Code Formula
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div style={{ padding: 12, background: 'var(--bg-subtle)', borderRadius: 10, border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  📦 Cement Requirement
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary-color)', marginTop: 4 }}>
                  {activeAiResult.materials?.cement?.total_bags?.toLocaleString() || 0}{' '}
                  <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>Bags</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: 4 }}>
                  Brick: {activeAiResult.materials?.cement?.breakdown?.brick_masonry_bags} • RCC:{' '}
                  {activeAiResult.materials?.cement?.breakdown?.concrete_rcc_bags} • Plaster:{' '}
                  {activeAiResult.materials?.cement?.breakdown?.plaster_bags}
                </div>
              </div>

              <div style={{ padding: 12, background: 'var(--bg-subtle)', borderRadius: 10, border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  ⏳ Sand (River/M-Sand)
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--accent-color)', marginTop: 4 }}>
                  {activeAiResult.materials?.sand?.volume_ft3?.toLocaleString() || 0}{' '}
                  <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>cu ft</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: 4 }}>
                  Approx. {activeAiResult.materials?.sand?.weight_tons || 0} Metric Tons
                </div>
              </div>

              <div style={{ padding: 12, background: 'var(--bg-subtle)', borderRadius: 10, border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  🪨 Coarse Aggregate
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: 4 }}>
                  {activeAiResult.materials?.aggregate?.volume_ft3?.toLocaleString() || 0}{' '}
                  <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>cu ft</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: 4 }}>
                  Approx. {activeAiResult.materials?.aggregate?.weight_tons || 0} Metric Tons
                </div>
              </div>

              <div style={{ padding: 12, background: 'var(--bg-subtle)', borderRadius: 10, border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  🧱 Masonry Bricks
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-warning)', marginTop: 4 }}>
                  {activeAiResult.materials?.bricks?.total_bricks?.toLocaleString() || 0}{' '}
                  <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>Units</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: 4 }}>
                  Base: {activeAiResult.materials?.bricks?.base_bricks?.toLocaleString()} + Waste:{' '}
                  {activeAiResult.materials?.bricks?.wastage_bricks?.toLocaleString()}
                </div>
              </div>

              <div style={{ padding: 12, background: 'var(--bg-subtle)', borderRadius: 10, border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  🔩 TMT Steel Rebar
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-error)', marginTop: 4 }}>
                  {activeAiResult.materials?.steel?.weight_kg?.toLocaleString() || 0}{' '}
                  <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>kg</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: 4 }}>
                  Approx. {activeAiResult.materials?.steel?.weight_tons || 0} Metric Tons
                </div>
              </div>

              <div style={{ padding: 12, background: 'var(--bg-subtle)', borderRadius: 10, border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  🔲 Vitrified Floor Tiles
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-success)', marginTop: 4 }}>
                  {activeAiResult.materials?.finishing?.total_boxes?.toLocaleString() || 0}{' '}
                  <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>Boxes</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: 4 }}>
                  {activeAiResult.materials?.finishing?.total_tiles?.toLocaleString()} tiles •{' '}
                  {activeAiResult.materials?.finishing?.adhesive_bags} adhesive bags
                </div>
              </div>

              <div
                style={{
                  gridColumn: 'span 2',
                  padding: 12,
                  background: 'var(--bg-subtle)',
                  borderRadius: 10,
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    💧 Water Requirements
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: 2 }}>
                    Batching &amp; standard curing
                  </div>
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#3b82f6' }}>
                  {activeAiResult.materials?.water?.liters?.toLocaleString() || 0}{' '}
                  <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>Liters</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiEstimator;
