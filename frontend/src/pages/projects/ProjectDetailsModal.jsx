import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  FolderKanban,
  CheckSquare,
  FileText,
  Calculator,
  Sparkles,
  BrickWall,
  Layers,
  Receipt,
  Calendar,
  MapPin,
  Download,
  ExternalLink,
  Eye,
  ArrowRight,
  Clock,
  CheckCircle2,
  Activity,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getProjectSpentDetails, syncProjectExpenses } from '../../services/projectService';
import { syncSites } from '../../services/siteService';
import { syncTasksBySite } from '../../services/taskService';
import { syncDocumentsByProject } from '../../services/documentService';
import { syncProjectEstimations } from '../../services/estimationService';
import { formatCompactCurrency } from '../../utils/formatters';
import Modal from '../../components/common/Modal';
import { Skeleton } from '../../components/common/Skeleton';
import DocumentPreview from '../documents/DocumentPreview';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'documents', label: 'Documents' },
  { key: 'estimations', label: 'Estimations' }
];

const formatDate = (val) => {
  if (!val) return '—';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const getTaskStatusMeta = (raw) => {
  const s = String(raw || 'todo').toLowerCase();
  if (s === 'done' || s === 'completed') return { label: 'Done', cls: 'is-success' };
  if (s === 'in-progress' || s === 'in_progress') return { label: 'In Progress', cls: 'is-copper' };
  if (s === 'in-review' || s === 'in_review') return { label: 'In Review', cls: 'is-info' };
  return { label: 'To Do', cls: 'is-warning' };
};

const getPriorityMeta = (raw) => {
  const p = String(raw || 'medium').toLowerCase();
  if (p === 'high' || p === 'urgent') return { label: p, cls: 'is-danger' };
  if (p === 'low') return { label: 'low', cls: 'is-info' };
  return { label: 'medium', cls: 'is-warning' };
};

const ProjectDetailsModal = ({ project, onClose, onViewSpend }) => {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(false);
  const [sites, setSites] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [estimations, setEstimations] = useState({
    aiEstimations: [],
    bricks: [],
    materials: [],
    costs: []
  });
  const [previewDoc, setPreviewDoc] = useState(null);

  const projectId = project?.id || project?._id || '';

  const loadDetails = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const [sitesRes, docsRes, estRes] = await Promise.allSettled([
        syncSites(token, projectId),
        syncDocumentsByProject(projectId, token),
        syncProjectEstimations(projectId, null, token),
        syncProjectExpenses(projectId, token)
      ]);

      const projectSites =
        sitesRes.status === 'fulfilled' && Array.isArray(sitesRes.value) ? sitesRes.value : [];
      setSites(projectSites);

      if (projectSites.length > 0) {
        const taskBatches = await Promise.allSettled(
          projectSites.map((s) => syncTasksBySite(s.id, token))
        );
        const merged = [];
        taskBatches.forEach((res, idx) => {
          if (res.status === 'fulfilled' && Array.isArray(res.value)) {
            res.value.forEach((t) => {
              merged.push({ ...t, siteName: projectSites[idx]?.name || 'Site' });
            });
          }
        });
        setTasks(merged);
      } else {
        setTasks([]);
      }

      setDocuments(
        docsRes.status === 'fulfilled' && Array.isArray(docsRes.value) ? docsRes.value : []
      );
      setEstimations(
        estRes.status === 'fulfilled' && estRes.value
          ? estRes.value
          : { aiEstimations: [], bricks: [], materials: [], costs: [] }
      );
    } finally {
      setLoading(false);
    }
  }, [projectId, token]);

  useEffect(() => {
    setActiveTab('all');
    loadDetails();
  }, [loadDetails]);

  const spentDetails = useMemo(
    () => (projectId ? getProjectSpentDetails(projectId) : { allocated: 0, spent: 0, remaining: 0, percent: 0 }),
    [projectId, loading]
  );

  const aiList = estimations.aiEstimations || [];
  const bricksList = estimations.bricks || [];
  const materialsList = estimations.materials || [];
  const costsList = (estimations.costs || []).filter((c) => !c.isAiEstimate && !c.aiEstimateId);

  const totalEstimations = aiList.length + bricksList.length + materialsList.length + costsList.length;
  const completedTasks = tasks.filter((t) => {
    const s = String(t.status || t.stage || '').toLowerCase();
    return s === 'done' || s === 'completed';
  }).length;

  const counts = {
    all: tasks.length + documents.length + totalEstimations,
    tasks: tasks.length,
    documents: documents.length,
    estimations: totalEstimations
  };

  if (!project) return null;

  const normalizedStatus = String(project.status || 'active').toLowerCase();
  const isCompleted = normalizedStatus === 'completed';
  const isPlanning = normalizedStatus === 'planning';
  const statusClass = isCompleted ? 'is-success' : isPlanning ? 'is-warning' : 'is-copper';
  const StatusIcon = isCompleted ? CheckCircle2 : isPlanning ? Clock : Activity;

  const showTasks = activeTab === 'all' || activeTab === 'tasks';
  const showDocs = activeTab === 'all' || activeTab === 'documents';
  const showEsts = activeTab === 'all' || activeTab === 'estimations';

  return (
    <>
      <Modal isOpen={Boolean(project)} onClose={() => { if (!previewDoc) onClose(); }} maxWidth={960} zIndex={950}>
        <div className="proj-detail-shell">
          {/* Header */}
          <header className="proj-detail-head">
            <div className="proj-detail-head-copy">
              <div className="proj-detail-title-row">
                <FolderKanban size={20} strokeWidth={1.9} className="is-copper" aria-hidden="true" />
                <h2 className="proj-detail-title">{project.name}</h2>
                <span className={`dash-pill ${statusClass}`}>
                  <StatusIcon size={12} strokeWidth={2} aria-hidden="true" />
                  <span>{project.status || 'active'}</span>
                </span>
              </div>
              {project.description && <p className="proj-detail-desc">{project.description}</p>}
              <div className="proj-detail-meta">
                <span>
                  <MapPin size={13} aria-hidden="true" />
                  {sites.length > 0
                    ? `${sites.length} ${sites.length === 1 ? 'site' : 'sites'} (${sites.map((s) => s.name).join(', ')})`
                    : 'No sites linked'}
                </span>
                <span>
                  <Calendar size={13} aria-hidden="true" />
                  {project.startDate || 'Start N/A'} — {project.endDate || 'End N/A'}
                </span>
              </div>
            </div>

            <div className="proj-detail-head-actions">
              <button
                type="button"
                className="dash-btn-outline"
                onClick={loadDetails}
                disabled={loading}
                aria-label="Refresh project details"
              >
                <RefreshCw size={13} className={loading ? 'spin-anim' : ''} aria-hidden="true" />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                className="dash-btn-outline"
                onClick={() => onViewSpend(project)}
              >
                <Receipt size={13} aria-hidden="true" />
                <span>Spent Breakdown</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="ops-modal-close"
                aria-label="Close project details"
              >
                <X size={16} />
              </button>
            </div>
          </header>

          {/* Compact KPI Strip */}
          <div className="proj-detail-stats">
            <div className="proj-detail-stat">
              <span className="proj-detail-stat-k">Budget Utilized</span>
              <span className="proj-detail-stat-v">
                {formatCompactCurrency(spentDetails.spent)} / {formatCompactCurrency(spentDetails.allocated)}
              </span>
              <span className="proj-detail-stat-sub">{spentDetails.percent}% utilized</span>
            </div>
            <div className="proj-detail-stat">
              <span className="proj-detail-stat-k">Tasks</span>
              <span className="proj-detail-stat-v">{tasks.length}</span>
              <span className="proj-detail-stat-sub">{completedTasks} completed</span>
            </div>
            <div className="proj-detail-stat">
              <span className="proj-detail-stat-k">Documents</span>
              <span className="proj-detail-stat-v">{documents.length}</span>
              <span className="proj-detail-stat-sub">Archived files</span>
            </div>
            <div className="proj-detail-stat">
              <span className="proj-detail-stat-k">Estimation Files</span>
              <span className="proj-detail-stat-v">{totalEstimations}</span>
              <span className="proj-detail-stat-sub">AI, brick, material &amp; cost</span>
            </div>
          </div>

          {/* Section Filter Tabs */}
          <div className="proj-detail-tabs">
            <div className="ops-filter-tabs" role="tablist" aria-label="Project detail sections">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  className={`ops-filter-tab ${activeTab === tab.key ? 'is-active' : ''}`}
                  onClick={() => setActiveTab(tab.key)}
                >
                  <span>{tab.label}</span>
                  <span className="ops-filter-count">{counts[tab.key]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Content Body */}
          <div className="proj-detail-body">
            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <Skeleton width="32%" height={18} />
                <Skeleton width="100%" height={68} radius="10px" />
                <Skeleton width="100%" height={68} radius="10px" />
                <Skeleton width="36%" height={18} />
                <Skeleton width="100%" height={68} radius="10px" />
              </div>
            ) : (
              <>
                {/* 1. Tasks */}
                {showTasks && (
                  <section className="proj-detail-section" aria-label="Project tasks">
                    <div className="proj-detail-sec-head">
                      <h3 className="proj-detail-sec-title">
                        <CheckSquare size={16} strokeWidth={1.9} aria-hidden="true" />
                        <span>Tasks ({tasks.length})</span>
                      </h3>
                      <Link
                        to={sites[0]?.id ? `/tasks?siteId=${encodeURIComponent(sites[0].id)}` : '/tasks'}
                        className="dash-panel-link"
                        onClick={onClose}
                      >
                        <span>Open Tasks</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </Link>
                    </div>

                    {tasks.length > 0 ? (
                      <div className="proj-detail-list">
                        {tasks.map((task) => {
                          const st = getTaskStatusMeta(task.status || task.stage);
                          const pri = getPriorityMeta(task.priority);
                          return (
                            <div key={task.id} className="proj-detail-item">
                              <div className="proj-detail-item-main">
                                <div className="proj-detail-item-title">{task.name}</div>
                                <div className="proj-detail-item-sub">
                                  <span>{task.siteName}</span>
                                  {task.deadline && (
                                    <>
                                      <span>·</span>
                                      <span>Due {formatDate(task.deadline)}</span>
                                    </>
                                  )}
                                  {task.description && (
                                    <>
                                      <span>·</span>
                                      <span>{task.description}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                              <div className="proj-detail-item-badges">
                                <span className={`dash-pill ${pri.cls}`} style={{ textTransform: 'capitalize' }}>
                                  {pri.label}
                                </span>
                                <span className={`dash-pill ${st.cls}`}>{st.label}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="proj-detail-empty">
                        No tasks added for this project yet.
                      </div>
                    )}
                  </section>
                )}

                {/* 2. Documents */}
                {showDocs && (
                  <section className="proj-detail-section" aria-label="Project documents">
                    <div className="proj-detail-sec-head">
                      <h3 className="proj-detail-sec-title">
                        <FileText size={16} strokeWidth={1.9} aria-hidden="true" />
                        <span>Documents ({documents.length})</span>
                      </h3>
                      <Link
                        to={projectId ? `/documents?projectId=${encodeURIComponent(projectId)}` : '/documents'}
                        className="dash-panel-link"
                        onClick={onClose}
                      >
                        <span>Open Vault</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </Link>
                    </div>

                    {documents.length > 0 ? (
                      <div className="proj-detail-list">
                        {documents.map((doc) => (
                          <div key={doc.id} className="proj-detail-item">
                            <div className="proj-detail-item-main">
                              <div className="proj-detail-item-title">{doc.name}</div>
                              <div className="proj-detail-item-sub">
                                <span>{doc.category || 'General'}</span>
                                {doc.fileSize && (
                                  <>
                                    <span>·</span>
                                    <span>{doc.fileSize}</span>
                                  </>
                                )}
                                {doc.uploadedBy && (
                                  <>
                                    <span>·</span>
                                    <span>By {doc.uploadedBy}</span>
                                  </>
                                )}
                                <span>·</span>
                                <span>{formatDate(doc.createdAt)}</span>
                              </div>
                            </div>
                            <div className="proj-detail-item-actions">
                              <button
                                type="button"
                                className="dash-btn-outline"
                                onClick={() => setPreviewDoc(doc)}
                              >
                                <Eye size={13} aria-hidden="true" />
                                <span>Preview</span>
                              </button>
                              <a
                                href={doc.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="dash-btn-outline"
                                aria-label={`Open ${doc.name}`}
                              >
                                <ExternalLink size={13} aria-hidden="true" />
                              </a>
                              <a
                                href={doc.fileUrl}
                                download={doc.name}
                                className="dash-btn-outline"
                                aria-label={`Download ${doc.name}`}
                              >
                                <Download size={13} aria-hidden="true" />
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="proj-detail-empty">
                        No documents uploaded for this project yet.
                      </div>
                    )}
                  </section>
                )}

                {/* 3. Estimation Files */}
                {showEsts && (
                  <section className="proj-detail-section" aria-label="Project estimation files">
                    <div className="proj-detail-sec-head">
                      <h3 className="proj-detail-sec-title">
                        <Calculator size={16} strokeWidth={1.9} aria-hidden="true" />
                        <span>Estimation Files ({totalEstimations})</span>
                      </h3>
                      <Link
                        to={
                          projectId
                            ? `/calculators?projectId=${encodeURIComponent(projectId)}&tab=ai_estimator`
                            : '/calculators?tab=ai_estimator'
                        }
                        className="dash-panel-link"
                        onClick={onClose}
                      >
                        <span>Open Estimator</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </Link>
                    </div>

                    {totalEstimations > 0 ? (
                      <div className="proj-detail-list">
                        {aiList.map((ai) => (
                          <div key={`ai-${ai.id}`} className="proj-detail-item">
                            <div className="proj-detail-item-main">
                              <div className="proj-detail-item-title">
                                <Sparkles size={13} className="is-copper" aria-hidden="true" />
                                <span>AI Multi-Model Estimate — {ai.input_summary?.quality || 'Standard'}</span>
                              </div>
                              <div className="proj-detail-item-sub">
                                {ai.input_summary?.built_up_area_sqft && (
                                  <>
                                    <span>{Number(ai.input_summary.built_up_area_sqft).toLocaleString('en-IN')} sq.ft</span>
                                    <span>·</span>
                                  </>
                                )}
                                {ai.input_summary?.concrete_grade && (
                                  <>
                                    <span>{ai.input_summary.concrete_grade}</span>
                                    <span>·</span>
                                  </>
                                )}
                                <span>{formatDate(ai.createdAt)}</span>
                              </div>
                            </div>
                            <span className="proj-detail-item-amount">
                              {formatCompactCurrency(Number(ai.primary_cost) || 0)}
                            </span>
                          </div>
                        ))}

                        {bricksList.map((b) => (
                          <div key={`brk-${b.id}`} className="proj-detail-item">
                            <div className="proj-detail-item-main">
                              <div className="proj-detail-item-title">
                                <BrickWall size={13} aria-hidden="true" />
                                <span>Brick Masonry Estimation</span>
                              </div>
                              <div className="proj-detail-item-sub">
                                <span>
                                  {b.length} × {b.height} ft ({b.thickness}&quot;)
                                </span>
                                <span>·</span>
                                <span>{formatDate(b.createdAt)}</span>
                              </div>
                            </div>
                            <span className="proj-detail-item-amount">
                              {Number(b.bricksNeeded || 0).toLocaleString('en-IN')} bricks
                            </span>
                          </div>
                        ))}

                        {materialsList.map((m) => (
                          <div key={`mat-${m.id}`} className="proj-detail-item">
                            <div className="proj-detail-item-main">
                              <div className="proj-detail-item-title">
                                <Layers size={13} aria-hidden="true" />
                                <span>{m.name || m.materialName || 'Material Estimate'}</span>
                              </div>
                              <div className="proj-detail-item-sub">
                                <span>
                                  {Number(m.quantity || 0).toLocaleString('en-IN')} {m.unit || 'units'}
                                </span>
                                <span>·</span>
                                <span>{formatDate(m.createdAt)}</span>
                              </div>
                            </div>
                            <span className="proj-detail-item-amount">
                              ₹{Number(m.totalCost || 0).toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}

                        {costsList.map((c) => (
                          <div key={`cst-${c.id}`} className="proj-detail-item">
                            <div className="proj-detail-item-main">
                              <div className="proj-detail-item-title">
                                <Calculator size={13} aria-hidden="true" />
                                <span>Cost / BOQ Estimate{c.qualityTier ? ` — ${c.qualityTier}` : ''}</span>
                              </div>
                              <div className="proj-detail-item-sub">
                                {c.totalBuiltUpArea ? (
                                  <>
                                    <span>{Number(c.totalBuiltUpArea).toLocaleString('en-IN')} sq.ft</span>
                                    <span>·</span>
                                  </>
                                ) : null}
                                <span>{formatDate(c.createdAt)}</span>
                              </div>
                            </div>
                            <span className="proj-detail-item-amount">
                              {formatCompactCurrency(Number(c.totalEstimatedCost) || 0)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="proj-detail-empty">
                        No estimation files saved for this project yet.
                      </div>
                    )}
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </Modal>

      <DocumentPreview document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </>
  );
};

export default ProjectDetailsModal;
