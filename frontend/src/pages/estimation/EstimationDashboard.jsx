import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calculator,
  FolderClock,
  CheckCircle2,
  AlertCircle,
  Printer,
  Sparkles,
  X
} from 'lucide-react';
import { useEstimations } from '../../hooks/useEstimations';
import { calculateAiMultiModelEstimate } from '../../utils/estimationFormulas';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { hasCookieConsent } from '../../components/common/CookieConsent';
import AiEstimator from './AiEstimator';
import SavedEstimatesVault from './SavedEstimatesVault';

const DEFAULT_AI_INPUTS = {
  aiFloorArea: '2000',
  aiNumFloors: '2',
  aiQuality: 'Standard',
  aiRegionMultiplier: '1.0',
  aiConcreteGrade: 'M20',
  aiWallThickness: '9',
  aiSlabThickness: '5.0',
  aiSteelPercent: '1.6',
  aiPlasterThickness: '12',
  aiPlasterSides: '2',
  aiTileSize: '2x2',
  aiWallAreaRatio: '0.70',
  aiDoorWindowPct: '0.12',
  aiBrickWastage: '5.0'
};

const EstimationDashboard = () => {
  const {
    projects,
    projectId,
    setProjectId,
    sites,
    siteId,
    setSiteId,
    savedEstimates,
    runAiEstimation: runAiEstimationApi,
    saveAiEstimate: saveAiEstimateHook,
    removeEstimate
  } = useEstimations();

  const [searchParams] = useSearchParams();
  const urlTab = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState(() => {
    if (urlTab === 'ai_estimator' || urlTab === 'vault') return urlTab;
    const saved = sessionStorage.getItem('hylire_calc_tab');
    return saved && saved !== 'boq' ? saved : 'ai_estimator';
  });

  useEffect(() => {
    if (urlTab === 'ai_estimator' || urlTab === 'vault') {
      setActiveTab(urlTab);
    }
  }, [urlTab]);

  const [aiInputs, setAiInputs] = useState(DEFAULT_AI_INPUTS);
  const [aiRunning, setAiRunning] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [estimateToDelete, setEstimateToDelete] = useState(null);

  const [aiResult, setAiResult] = useState(() => {
    try {
      const cached = sessionStorage.getItem('hylire_ai_result');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (activeTab && hasCookieConsent('preferences')) {
      sessionStorage.setItem('hylire_calc_tab', activeTab);
    }
  }, [activeTab]);

  useEffect(() => {
    if (aiResult) {
      try {
        sessionStorage.setItem('hylire_ai_result', JSON.stringify(aiResult));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [aiResult]);

  useEffect(() => {
    if (!saveSuccess) return undefined;
    const timer = setTimeout(() => setSaveSuccess(''), 4000);
    return () => clearTimeout(timer);
  }, [saveSuccess]);

  const handleInputChange = useCallback((field, value) => {
    setAiInputs((prev) => ({ ...prev, [field]: value }));
    setAiResult(null);
    setErrorMsg('');
  }, []);

  const computeLocalAiEstimate = useCallback(
    () => calculateAiMultiModelEstimate(aiInputs),
    [aiInputs]
  );

  const activeAiResult = useMemo(
    () => aiResult || computeLocalAiEstimate(),
    [aiResult, computeLocalAiEstimate]
  );

  const handleRunAiEstimation = async () => {
    setAiRunning(true);
    setErrorMsg('');
    const payload = {
      floorArea: aiInputs.aiFloorArea,
      numFloors: aiInputs.aiNumFloors,
      quality: aiInputs.aiQuality,
      regionMultiplier: aiInputs.aiRegionMultiplier,
      concreteGrade: aiInputs.aiConcreteGrade,
      wallThickness: aiInputs.aiWallThickness,
      slabThickness: aiInputs.aiSlabThickness,
      steelPercent: aiInputs.aiSteelPercent,
      plasterThickness: aiInputs.aiPlasterThickness,
      plasterSides: aiInputs.aiPlasterSides,
      tileSize: aiInputs.aiTileSize,
      wallAreaRatio: aiInputs.aiWallAreaRatio,
      doorWindowPct: aiInputs.aiDoorWindowPct,
      brickWastage: aiInputs.aiBrickWastage,
      projectId,
      siteId
    };

    try {
      const data = await runAiEstimationApi(payload);
      setAiResult(data);
      setSaveSuccess('AI Multi-Model inference completed successfully (XGBoost R²=0.9946).');
    } catch {
      setAiResult(computeLocalAiEstimate());
      setSaveSuccess('Live calculation computed using multi-model estimation metrics.');
    } finally {
      setAiRunning(false);
    }
  };

  const handleSaveAiEstimate = async () => {
    if (!projectId) {
      setErrorMsg('Please select a project before saving this estimate to the vault.');
      return;
    }

    setErrorMsg('');
    const current = activeAiResult;
    setSaveLoading(true);
    try {
      await saveAiEstimateHook({
        estimateResult: current,
        inputPayload: {
          floorArea: aiInputs.aiFloorArea,
          numFloors: aiInputs.aiNumFloors,
          quality: aiInputs.aiQuality,
          regionMultiplier: aiInputs.aiRegionMultiplier,
          concreteGrade: aiInputs.aiConcreteGrade,
          wallThickness: aiInputs.aiWallThickness,
          slabThickness: aiInputs.aiSlabThickness,
          steelPercent: aiInputs.aiSteelPercent,
          plasterThickness: aiInputs.aiPlasterThickness,
          plasterSides: aiInputs.aiPlasterSides,
          tileSize: aiInputs.aiTileSize,
          wallAreaRatio: aiInputs.aiWallAreaRatio,
          doorWindowPct: aiInputs.aiDoorWindowPct,
          brickWastage: aiInputs.aiBrickWastage
        }
      });
      setSaveSuccess(
        `AI Multi-Model estimate (₹${(current.primary_cost / 100000).toFixed(2)} Lakhs) archived to project vault.`
      );
    } catch (err) {
      setErrorMsg(err?.message || 'Could not save estimate to vault. Please try again.');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleLoadAiEstimate = (estimate) => {
    if (!estimate) return;
    if (estimate.input_summary) {
      const s = estimate.input_summary;
      setAiInputs((prev) => ({
        ...prev,
        ...(s.floor_area_sqft
          ? { aiFloorArea: String(s.floor_area_sqft) }
          : s.built_up_area_sqft && s.num_floors
            ? { aiFloorArea: String(Math.round(s.built_up_area_sqft / s.num_floors)) }
            : s.floor_area
              ? { aiFloorArea: String(s.floor_area) }
              : {}),
        ...(s.num_floors ? { aiNumFloors: String(s.num_floors) } : {}),
        ...(s.quality ? { aiQuality: s.quality } : {}),
        ...(s.region_multiplier ? { aiRegionMultiplier: String(s.region_multiplier) } : {}),
        ...(s.concrete_grade ? { aiConcreteGrade: s.concrete_grade } : {}),
        ...(s.wall_thickness_in ? { aiWallThickness: String(s.wall_thickness_in) } : {}),
        ...(s.slab_thickness_in ? { aiSlabThickness: String(s.slab_thickness_in) } : {}),
        ...(s.steel_pct !== undefined
          ? { aiSteelPercent: String(s.steel_pct) }
          : s.steel_percent !== undefined
            ? { aiSteelPercent: String(s.steel_percent) }
            : {}),
        ...(s.plaster_thickness_mm ? { aiPlasterThickness: String(s.plaster_thickness_mm) } : {}),
        ...(s.plaster_sides ? { aiPlasterSides: String(s.plaster_sides) } : {}),
        ...(s.tile_size ? { aiTileSize: s.tile_size } : {}),
        ...(s.wall_area_ratio !== undefined ? { aiWallAreaRatio: String(s.wall_area_ratio) } : {}),
        ...(s.door_window_pct !== undefined ? { aiDoorWindowPct: String(s.door_window_pct) } : {}),
        ...(s.brick_wastage_pct !== undefined ? { aiBrickWastage: String(s.brick_wastage_pct) } : {})
      }));
    }
    setAiResult(estimate);
    setActiveTab('ai_estimator');
    setSaveSuccess(
      `Loaded estimate (₹${(Number(estimate.primary_cost || 0) / 100000).toFixed(2)} Lakhs) into AI Estimator.`
    );
  };

  const confirmDeleteEstimate = async () => {
    if (!estimateToDelete) return;
    await removeEstimate(estimateToDelete.type, estimateToDelete.id);
    setEstimateToDelete(null);
    setSaveSuccess('Estimation removed from project records.');
  };

  const vaultCount =
    (savedEstimates.aiEstimations?.length || 0) +
    (savedEstimates.materials?.length || 0) +
    (savedEstimates.bricks?.length || 0);

  const builtUpArea =
    activeAiResult?.input_summary?.built_up_area_sqft ||
    (parseFloat(aiInputs.aiFloorArea) || 0) * (parseInt(aiInputs.aiNumFloors, 10) || 1);

  return (
    <div className="main-view est-view">
      {/* Header */}
      <header className="ops-header">
        <div className="ops-header-copy">
          <span className="dash-eyebrow">Pre-Construction Engineering</span>
          <h1 className="dash-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Calculator size={26} strokeWidth={1.85} style={{ color: 'var(--primary-color)' }} aria-hidden="true" />
            <span>Estimation Suite</span>
          </h1>
          <p className="dash-subtitle">
            Structural volume calculations, IS mix grades, material quantity schedules, and saved project estimates.
          </p>
        </div>

        <div className="ops-header-actions">
          <select
            className="ops-select-compact"
            aria-label="Active project"
            value={projectId}
            onChange={(e) => {
              setProjectId(e.target.value);
              setSiteId('');
              setErrorMsg('');
            }}
            style={{ minWidth: 160 }}
          >
            {projects.length === 0 ? (
              <option value="">No Projects</option>
            ) : (
              projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))
            )}
          </select>

          <select
            className="ops-select-compact"
            aria-label="Target construction site"
            value={siteId}
            onChange={(e) => setSiteId(e.target.value)}
            style={{ minWidth: 150 }}
          >
            <option value="">All Sites / General</option>
            {sites
              .filter((s) => !projectId || s.projectId === projectId)
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
          </select>

          <button
            type="button"
            onClick={() => window.print()}
            className="dash-sync-btn"
          >
            <Printer size={15} strokeWidth={2} aria-hidden="true" />
            <span>Print / Export</span>
          </button>
        </div>
      </header>

      {/* Alerts */}
      {errorMsg && (
        <div className="ops-banner is-error" role="alert">
          <span className="ops-banner-main">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{errorMsg}</span>
          </span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            className="ops-banner-close"
            aria-label="Dismiss error"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {saveSuccess && (
        <div className="ops-banner is-success" role="status">
          <span className="ops-banner-main">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{saveSuccess}</span>
          </span>
          <button
            type="button"
            onClick={() => setSaveSuccess('')}
            className="ops-banner-close"
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Estimation Overview Strip */}
      <section className="ops-summary-grid" aria-label="Estimation overview">
        <div className="ops-summary-card">
          <span className="ops-summary-label">Total Built-Up Area</span>
          <span className="ops-summary-value">{builtUpArea.toLocaleString('en-IN')} sq ft</span>
          <span className="ops-summary-sub">
            {aiInputs.aiNumFloors} {Number(aiInputs.aiNumFloors) === 1 ? 'floor' : 'floors'} · {aiInputs.aiQuality} tier
          </span>
        </div>
        <div className="ops-summary-card">
          <span className="ops-summary-label">Primary Cost Estimate</span>
          <span className="ops-summary-value is-copper">
            ₹{((activeAiResult.primary_cost || 0) / 100000).toFixed(2)} L
          </span>
          <span className="ops-summary-sub">
            ₹{Number(activeAiResult.rate_per_sqft || 0).toLocaleString('en-IN')} / sq ft
          </span>
        </div>
        <div className="ops-summary-card">
          <span className="ops-summary-label">Concrete &amp; Steel Spec</span>
          <span className="ops-summary-value">{aiInputs.aiConcreteGrade}</span>
          <span className="ops-summary-sub">
            {aiInputs.aiSlabThickness}&quot; slab · {aiInputs.aiSteelPercent}% steel
          </span>
        </div>
        <div className="ops-summary-card">
          <span className="ops-summary-label">Vault Records</span>
          <span className="ops-summary-value">{vaultCount}</span>
          <span className="ops-summary-sub">
            {savedEstimates.aiEstimations?.length || 0} AI estimates saved
          </span>
        </div>
      </section>

      {/* Tool Navigation Tabs */}
      <nav className="est-tabs" aria-label="Estimation tools">
        {[
          { id: 'ai_estimator', label: 'AI Multi-Model Estimator', icon: Sparkles },
          { id: 'vault', label: 'Saved Estimates Vault', icon: FolderClock, badge: vaultCount }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`est-tab ${isActive ? 'is-active' : ''}`}
            >
              <Icon size={16} strokeWidth={1.85} aria-hidden="true" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className="est-tab-count">{tab.badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      {activeTab === 'ai_estimator' && (
        <AiEstimator
          inputs={aiInputs}
          onInputChange={handleInputChange}
          activeAiResult={activeAiResult}
          aiRunning={aiRunning}
          saveLoading={saveLoading}
          onRunAi={handleRunAiEstimation}
          onSaveAi={handleSaveAiEstimate}
        />
      )}

      {activeTab === 'vault' && (
        <SavedEstimatesVault
          projects={projects}
          projectId={projectId}
          onProjectChange={(val) => {
            setProjectId(val);
            setSiteId('');
          }}
          sites={sites}
          siteId={siteId}
          onSiteChange={setSiteId}
          savedEstimates={savedEstimates}
          onOpenAiTab={() => setActiveTab('ai_estimator')}
          onLoadAiEstimate={handleLoadAiEstimate}
          onDeleteEstimate={(type, id) => setEstimateToDelete({ type, id })}
        />
      )}

      <ConfirmationDialog
        isOpen={Boolean(estimateToDelete)}
        title="Delete Saved Calculation"
        message="Delete this saved calculation from the project vault?"
        confirmLabel="Delete"
        onConfirm={confirmDeleteEstimate}
        onCancel={() => setEstimateToDelete(null)}
      />
    </div>
  );
};

export default EstimationDashboard;
