import React, { useState, useEffect, useCallback, useRef } from 'react';
import { X, DollarSign, Receipt, PlusCircle, CheckCircle2, Layers, Edit3, Printer } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { EXPENSE_CATEGORIES } from '../../utils/constants';
import {
  getProjectSpentDetails,
  recordProjectExpense,
  syncProjectExpenses,
  syncProjects,
  updateProject
} from '../../services/projectService';
import AnimatedNumber from './AnimatedNumber';
import { Skeleton } from './Skeleton';

const EXIT_MS = 180;
const INITIAL_LOAD_MS = 240;

const escapeHtml = (val) =>
  String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const SpentBreakdownModal = ({ project, onClose, onExpenseAdded }) => {
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('Materials');
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseVendor, setExpenseVendor] = useState('');
  const [expenseSuccess, setExpenseSuccess] = useState('');
  const [expenseError, setExpenseError] = useState('');
  const { token } = useAuth();
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [editBudgetAmount, setEditBudgetAmount] = useState('');
  const [closing, setClosing] = useState(false);
  const [savingBudget, setSavingBudget] = useState(false);
  const [addingExpense, setAddingExpense] = useState(false);
  const [, setExpenseSyncTick] = useState(0);
  const [initialLoading, setInitialLoading] = useState(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const closeTimerRef = useRef(null);
  const loadTimerRef = useRef(null);
  const successTimerRef = useRef(null);

  const requestClose = useCallback(() => {
    if (closing) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      if (onClose) onClose();
      return;
    }
    setClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      if (onClose) onClose();
    }, EXIT_MS);
  }, [closing, onClose]);

  const projectKey = project?.id || project?._id || '';

  useEffect(() => {
    if (!projectKey) return undefined;
    let active = true;
    const syncPromise = Promise.allSettled([
      syncProjectExpenses(projectKey, token),
      syncProjects(token)
    ]).then(() => {
      if (active) setExpenseSyncTick((v) => v + 1);
    });

    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setInitialLoading(false);
      return () => {
        active = false;
      };
    }
    setInitialLoading(true);
    loadTimerRef.current = window.setTimeout(() => {
      if (active) setInitialLoading(false);
    }, INITIAL_LOAD_MS);
    syncPromise.catch(() => {});
    return () => {
      active = false;
      if (loadTimerRef.current) window.clearTimeout(loadTimerRef.current);
    };
  }, [projectKey, token]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [requestClose]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      if (loadTimerRef.current) window.clearTimeout(loadTimerRef.current);
      if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
    };
  }, []);

  if (!project) return null;

  const projectId = project.id || project._id;
  const modalDetails = getProjectSpentDetails(projectId);
  const isOver = modalDetails.spent > modalDetails.allocated && modalDetails.allocated > 0;
  const progressPercent = modalDetails.percent;
  const isBusy = initialLoading || savingBudget || addingExpense;

  const showSuccessTemporarily = (msg) => {
    setExpenseError('');
    setExpenseSuccess(msg);
    if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
    successTimerRef.current = window.setTimeout(() => setExpenseSuccess(''), 3500);
  };

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    const newBud = parseFloat(editBudgetAmount) || 0;
    if (newBud <= 0 || savingBudget) return;
    setSavingBudget(true);
    setExpenseError('');
    try {
      await updateProject(projectId, { budget: newBud }, token);
      setIsEditingBudget(false);
      showSuccessTemporarily(`Allocated budget updated to ₹${newBud.toLocaleString('en-IN')} successfully!`);
      if (onExpenseAdded) onExpenseAdded();
    } catch (err) {
      setExpenseError(err?.message || 'Could not update allocated budget. Please try again.');
    } finally {
      setSavingBudget(false);
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    const amt = parseFloat(expenseAmount) || 0;
    if (amt <= 0 || addingExpense) return;

    setAddingExpense(true);
    setExpenseError('');
    try {
      await recordProjectExpense(
        projectId,
        {
          amount: amt,
          category: expenseCategory,
          description: expenseDesc || `${expenseCategory} expenditure`,
          vendor: expenseVendor || 'Site Field Voucher'
        },
        token
      );

      showSuccessTemporarily(`Recorded ₹${amt.toLocaleString('en-IN')} under ${expenseCategory} successfully!`);
      setExpenseAmount('');
      setExpenseDesc('');
      setExpenseVendor('');

      if (onExpenseAdded) {
        onExpenseAdded();
      }
    } catch (err) {
      setExpenseError(err?.message || 'Could not record expense. Please try again.');
    } finally {
      setAddingExpense(false);
    }
  };

  const handlePrintReport = () => {
    const generatedAt = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    const rowsHtml =
      modalDetails.items && modalDetails.items.length > 0
        ? modalDetails.items
            .map((item) => {
              const dt = item.date
                ? new Date(item.date).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  })
                : '—';
              return `<tr>
                <td>${escapeHtml(dt)}</td>
                <td><span class="badge">${escapeHtml(item.category || item.type)}</span></td>
                <td><strong>${escapeHtml(item.name)}</strong>${item.desc ? `<div class="muted">${escapeHtml(item.desc)}</div>` : ''}</td>
                <td class="num">₹${(Number(item.amount) || 0).toLocaleString('en-IN')}</td>
              </tr>`;
            })
            .join('')
        : '<tr><td colspan="4" class="empty">No itemized transactions recorded yet.</td></tr>';

    const reportHtml = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(project.name)} — Budget Breakdown Report</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 28px; background: #fff; }
    .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 14px; margin-bottom: 20px; }
    .brand { font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: #475569; font-weight: 700; margin-bottom: 4px; }
    h1 { margin: 0 0 4px; font-size: 24px; }
    .sub { color: #64748b; font-size: 12px; margin: 0; }
    .meta { text-align: right; font-size: 11px; color: #64748b; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
    .stat { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; background: #f8fafc; }
    .stat-k { font-size: 11px; color: #64748b; margin-bottom: 4px; }
    .stat-v { font-size: 18px; font-weight: 700; font-variant-numeric: tabular-nums; }
    .stat-v.over { color: #b91c1c; }
    .stat-v.ok { color: #15803d; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; margin: 18px 0 8px; color: #334155; }
    .cats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 20px; }
    .cat { display: flex; justify-content: space-between; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 12px; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; text-align: left; vertical-align: top; }
    th { background: #f1f5f9; font-weight: 700; color: #1e293b; }
    .num { text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .badge { display: inline-block; padding: 2px 6px; border-radius: 4px; border: 1px solid #cbd5e1; font-size: 10px; text-transform: uppercase; font-weight: 700; }
    .muted { color: #64748b; font-size: 11px; margin-top: 2px; }
    .empty { text-align: center; color: #64748b; padding: 20px; }
    .foot { margin-top: 24px; padding-top: 10px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
    @page { margin: 14mm; }
  </style>
</head>
<body>
  <div class="head">
    <div>
      <div class="brand">Hylire Construction Management · Spend Breakdown Report</div>
      <h1>${escapeHtml(project.name)}</h1>
      <p class="sub">Detailed budget expenditure, category allocation &amp; itemized transactions</p>
    </div>
    <div class="meta">Generated<br/><strong>${escapeHtml(generatedAt)}</strong></div>
  </div>
  <div class="stats">
    <div class="stat"><div class="stat-k">Allocated Budget</div><div class="stat-v">₹${modalDetails.allocated.toLocaleString('en-IN')}</div></div>
    <div class="stat"><div class="stat-k">Total Budget Spent</div><div class="stat-v ${isOver ? 'over' : ''}">₹${modalDetails.spent.toLocaleString('en-IN')}</div></div>
    <div class="stat"><div class="stat-k">Remaining Balance</div><div class="stat-v ${isOver ? 'over' : 'ok'}">₹${modalDetails.remaining.toLocaleString('en-IN')}</div></div>
    <div class="stat"><div class="stat-k">Budget Utilized</div><div class="stat-v ${isOver ? 'over' : ''}">${progressPercent}%</div></div>
  </div>
  <h2>Expenditure by Category</h2>
  <div class="cats">
    <div class="cat"><span>Materials &amp; Concrete</span><strong>₹${modalDetails.materialsTotal.toLocaleString('en-IN')}</strong></div>
    <div class="cat"><span>Brickwork &amp; Masonry</span><strong>₹${modalDetails.bricksTotal.toLocaleString('en-IN')}</strong></div>
    <div class="cat"><span>Labor &amp; Operations</span><strong>₹${modalDetails.costsTotal.toLocaleString('en-IN')}</strong></div>
    <div class="cat"><span>Site Expenses &amp; Vouchers</span><strong>₹${modalDetails.manualSpent.toLocaleString('en-IN')}</strong></div>
  </div>
  <h2>Detailed Line Item Transactions</h2>
  <table>
    <thead><tr><th style="width:95px">Date</th><th style="width:140px">Category</th><th>Item / Description</th><th class="num" style="width:120px">Amount (₹)</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="foot"><span>Hylire Project Intelligence</span><span>${isOver ? `Exceeded budget by ₹${(modalDetails.spent - modalDetails.allocated).toLocaleString('en-IN')}` : `${progressPercent}% of capital deployed`}</span></div>
</body>
</html>`;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const frameDoc = iframe.contentWindow?.document;
    if (!frameDoc) {
      document.body.removeChild(iframe);
      return;
    }
    frameDoc.open();
    frameDoc.write(reportHtml);
    frameDoc.close();

    window.setTimeout(() => {
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } finally {
        window.setTimeout(() => {
          if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        }, 1000);
      }
    }, 150);
  };

  return (
    <div
      className={`modal-overlay ${closing ? 'is-closing' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'var(--modal-overlay, rgba(2, 6, 23, 0.72))',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 9999
      }}
    >
      <div
        className="modal-dialog modal-body-pad"
        role="dialog"
        aria-modal="true"
        aria-busy={isBusy}
        aria-label={`Spent breakdown for ${project.name}`}
        style={{
          background: 'linear-gradient(145deg, var(--glass-surface-elevated), var(--glass-bg-bottom))',
          backdropFilter: 'blur(24px) saturate(165%)',
          WebkitBackdropFilter: 'blur(24px) saturate(165%)',
          border: '1px solid var(--glass-border)',
          borderRadius: 16,
          maxWidth: 800,
          width: '100%',
          maxHeight: '90dvh',
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: 28,
          position: 'relative',
          boxShadow: 'var(--shadow-lg), inset 0 1px 0 var(--glass-highlight)'
        }}
      >
        {isBusy && <div className="hl-linear-bar is-auth" aria-hidden="true" />}

        {/* Modal Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, borderBottom: '1px solid var(--line)', paddingBottom: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <Receipt size={24} style={{ color: 'var(--primary-color)' }} />
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 24,
                  fontWeight: 700,
                  letterSpacing: '0.02em',
                  color: 'var(--ink)',
                  margin: 0
                }}
              >
                {project.name}
              </h2>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: 14, margin: 0 }}>
              Detailed budget expenditure, category allocation & itemized transactions
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <button
              type="button"
              onClick={handlePrintReport}
              disabled={initialLoading}
              aria-label="Print breakdown report"
              className="dash-btn-outline"
              style={{ height: 38, padding: '0 12px' }}
            >
              <Printer size={15} />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={requestClose}
              aria-label="Close modal"
              style={{
                width: 38,
                height: 38,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'var(--soft)',
                border: '1px solid var(--line)',
                borderRadius: 8,
                color: 'var(--ink)',
                cursor: 'pointer',
                transition: 'background 0.2s ease'
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {expenseError && (
          <div
            role="alert"
            style={{
              backgroundColor: 'var(--panel)',
              color: 'var(--danger)',
              padding: '10px 14px',
              borderRadius: 8,
              border: '1px solid var(--danger)',
              fontSize: 14,
              fontWeight: 600,
              marginBottom: 16
            }}
          >
            {expenseError}
          </div>
        )}

        {initialLoading ? (
          <div aria-label="Loading spent breakdown" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: 12
              }}
            >
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: 'var(--soft)',
                    padding: 14,
                    borderRadius: 10,
                    border: '1px solid var(--line)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10
                  }}
                >
                  <Skeleton width="62%" height={12} />
                  <Skeleton width="80%" height={26} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Skeleton width="35%" height={12} />
              <Skeleton width="100%" height={12} radius="6px" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
              {[0, 1, 2, 3].map((idx) => (
                <Skeleton key={idx} width="100%" height={42} radius="8px" />
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Skeleton width="42%" height={14} />
              <Skeleton width="100%" height={120} radius="10px" />
            </div>
          </div>
        ) : (
        <>
        {/* High-Level Financial Snapshot */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 12,
            marginBottom: 20
          }}
        >
          <div style={{ backgroundColor: 'var(--soft)', padding: 14, borderRadius: 10, border: '1px solid var(--line)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>Allocated Budget</span>
              <button
                type="button"
                onClick={() => {
                  setEditBudgetAmount(String(modalDetails.allocated || ''));
                  setIsEditingBudget((prev) => !prev);
                }}
                title="Edit Allocated Budget"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--primary-color)',
                  cursor: 'pointer',
                  padding: 2,
                  display: 'inline-flex',
                  alignItems: 'center'
                }}
              >
                <Edit3 size={14} />
              </button>
            </div>
            {isEditingBudget ? (
              <form onSubmit={handleSaveBudget} style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                <input
                  type="number"
                  value={editBudgetAmount}
                  onChange={(e) => setEditBudgetAmount(e.target.value)}
                  min="1"
                  required
                  style={{
                    width: '100%',
                    height: 32,
                    fontSize: 13,
                    padding: '0 8px',
                    backgroundColor: 'var(--panel)',
                    color: 'var(--ink)',
                    border: '1px solid var(--line)',
                    borderRadius: 6
                  }}
                />
                <button
                  type="submit"
                  disabled={savingBudget}
                  className="btn btn-primary"
                  style={{ padding: '0 10px', height: 32, fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  {savingBudget ? (
                    <span className="hl-btn-spinner" aria-hidden="true" style={{ width: 12, height: 12 }} />
                  ) : (
                    'Save'
                  )}
                </button>
              </form>
            ) : (
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, color: 'var(--ink)' }}>
                <AnimatedNumber value={modalDetails.allocated} formatter={(v) => `₹${Math.round(v).toLocaleString('en-IN')}`} duration={520} />
              </div>
            )}
          </div>

          <div
            style={{
              backgroundColor: 'var(--soft)',
              padding: 14,
              borderRadius: 10,
              border: `1px solid ${isOver ? 'var(--danger)' : 'var(--line)'}`
            }}
          >
            <span style={{ fontSize: 13, color: isOver ? 'var(--danger)' : 'var(--muted)', fontWeight: 600, display: 'block' }}>
              Total Budget Spent
            </span>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, color: isOver ? 'var(--danger)' : 'var(--ink)' }}>
              <AnimatedNumber value={modalDetails.spent} formatter={(v) => `₹${Math.round(v).toLocaleString('en-IN')}`} duration={520} />
            </div>
          </div>

          <div style={{ backgroundColor: 'var(--soft)', padding: 14, borderRadius: 10, border: '1px solid var(--line)' }}>
            <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600, display: 'block' }}>Remaining Balance</span>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, color: isOver ? 'var(--danger)' : 'var(--success)' }}>
              <AnimatedNumber value={modalDetails.remaining} formatter={(v) => `₹${Math.round(v).toLocaleString('en-IN')}`} duration={520} />
            </div>
          </div>

          <div style={{ backgroundColor: 'var(--soft)', padding: 14, borderRadius: 10, border: '1px solid var(--line)' }}>
            <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600, display: 'block' }}>Budget Utilized</span>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, color: isOver ? 'var(--danger)' : 'var(--ink)' }}>
              <AnimatedNumber value={progressPercent} formatter={(v) => `${Math.round(v)}%`} duration={520} />
            </div>
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
            <span style={{ color: 'var(--ink)' }}>EXPENDITURE RATIO</span>
            <span style={{ color: isOver ? 'var(--danger)' : 'var(--muted)' }}>
              {isOver
                ? `Exceeded budget by ₹${(modalDetails.spent - modalDetails.allocated).toLocaleString('en-IN')}`
                : `${progressPercent}% of capital deployed`}
            </span>
          </div>
          <div
            style={{
              width: '100%',
              height: 12,
              backgroundColor: 'var(--soft)',
              border: '1px solid var(--line)',
              borderRadius: 6,
              overflow: 'hidden'
            }}
          >
            {isOver ? (
              <div className="dash-progress-fill" style={{ display: 'flex', width: '100%', height: '100%' }}>
                <div style={{ width: '70%', height: '100%', backgroundColor: 'var(--info)' }} />
                <div className="hazard-stripe" style={{ width: '30%', height: '100%' }} />
              </div>
            ) : (
              <div
                className="dash-progress-fill"
                style={{
                  width: `${Math.min(100, progressPercent)}%`,
                  height: '100%',
                  backgroundColor: progressPercent > 85 ? 'var(--warning)' : 'var(--success)',
                  transition: 'width 0.4s ease'
                }}
              />
            )}
          </div>
        </div>

        {/* Itemized Category Summary */}
        <div style={{ marginBottom: 24 }}>
          <h3
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 16,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: 'var(--ink)',
              margin: '0 0 10px 0'
            }}
          >
            Expenditure by Category
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', backgroundColor: 'var(--soft)', borderRadius: 8, border: '1px solid var(--line)' }}>
              <span style={{ fontWeight: 600, color: 'var(--ink)', fontSize: 14 }}>Materials & Concrete</span>
              <strong style={{ color: 'var(--ink)', fontSize: 14 }}>₹{modalDetails.materialsTotal.toLocaleString('en-IN')}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', backgroundColor: 'var(--soft)', borderRadius: 8, border: '1px solid var(--line)' }}>
              <span style={{ fontWeight: 600, color: 'var(--ink)', fontSize: 14 }}>Brickwork & Masonry</span>
              <strong style={{ color: 'var(--ink)', fontSize: 14 }}>₹{modalDetails.bricksTotal.toLocaleString('en-IN')}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', backgroundColor: 'var(--soft)', borderRadius: 8, border: '1px solid var(--line)' }}>
              <span style={{ fontWeight: 600, color: 'var(--ink)', fontSize: 14 }}>Labor & Operations</span>
              <strong style={{ color: 'var(--ink)', fontSize: 14 }}>₹{modalDetails.costsTotal.toLocaleString('en-IN')}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', backgroundColor: 'var(--soft)', borderRadius: 8, border: '1px solid var(--line)' }}>
              <span style={{ fontWeight: 600, color: 'var(--ink)', fontSize: 14 }}>Site Expenses & Vouchers</span>
              <strong style={{ color: 'var(--ink)', fontSize: 14 }}>₹{modalDetails.manualSpent.toLocaleString('en-IN')}</strong>
            </div>
          </div>
        </div>

        {/* Detailed Transactions & Itemized Log */}
        <div style={{ marginBottom: 24 }}>
          <h3
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 16,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: 'var(--ink)',
              margin: '0 0 10px 0',
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}
          >
            <Layers size={18} /> Detailed Line Item Transactions
          </h3>

          <div
            style={{
              backgroundColor: 'var(--soft)',
              border: '1px solid var(--line)',
              borderRadius: 10,
              overflow: 'hidden'
            }}
          >
            {modalDetails.items && modalDetails.items.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                  <thead>
                    <tr style={{ backgroundColor: 'var(--panel)', borderBottom: '1px solid var(--line)' }}>
                      <th style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--ink)' }}>Date</th>
                      <th style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--ink)' }}>Category</th>
                      <th style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--ink)' }}>Item / Description</th>
                      <th style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--ink)', textAlign: 'right' }}>Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {modalDetails.items.map((item, idx) => (
                      <tr
                        key={item.id || idx}
                        style={{
                          borderBottom: idx < modalDetails.items.length - 1 ? '1px solid var(--line)' : 'none',
                          backgroundColor: idx % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.02)'
                        }}
                      >
                        <td style={{ padding: '10px 12px', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                          {item.date
                            ? new Date(item.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                            : '—'}
                        </td>
                        <td style={{ padding: '10px 12px' }}>
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              padding: '2px 6px',
                              borderRadius: 4,
                              border: '1px solid var(--line)',
                              backgroundColor: 'var(--panel)',
                              color: 'var(--ink)',
                              display: 'inline-block'
                            }}
                          >
                            {item.category || item.type}
                          </span>
                        </td>
                        <td style={{ padding: '10px 12px' }}>
                          <strong style={{ display: 'block', color: 'var(--ink)', fontSize: 13 }}>{item.name}</strong>
                          {item.desc && <span style={{ color: 'var(--muted)', fontSize: 12 }}>{item.desc}</span>}
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, color: 'var(--ink)', whiteSpace: 'nowrap' }}>
                          ₹{item.amount.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--muted)', fontSize: 14 }}>
                No itemized transactions recorded yet.
              </div>
            )}
          </div>
        </div>

        {/* Record New Expense Form */}
        <div
          style={{
            backgroundColor: 'var(--soft)',
            border: '1px solid var(--line)',
            borderRadius: 10,
            padding: 18
          }}
        >
          <h3
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 16,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: 'var(--ink)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              margin: '0 0 12px 0'
            }}
          >
            <DollarSign size={18} /> Record New Project Expense
          </h3>

          {expenseSuccess && (
            <div
              style={{
                backgroundColor: 'var(--panel)',
                color: 'var(--success)',
                padding: '10px 14px',
                borderRadius: 8,
                border: '1px solid var(--success)',
                fontSize: 14,
                fontWeight: 600,
                marginBottom: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <CheckCircle2 size={16} />
              <span>{expenseSuccess}</span>
            </div>
          )}

          <form onSubmit={handleAddExpense} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                  Expense Amount (₹) *
                </label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="e.g. 75000"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  required
                  min="1"
                  style={{
                    width: '100%',
                    height: 44,
                    fontSize: 14,
                    padding: '0 12px',
                    backgroundColor: 'var(--panel)',
                    color: 'var(--ink)',
                    border: '1px solid var(--line)',
                    borderRadius: 8
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                  Category *
                </label>
                <select
                  className="form-select"
                  value={expenseCategory}
                  onChange={(e) => setExpenseCategory(e.target.value)}
                  style={{
                    width: '100%',
                    height: 44,
                    fontSize: 14,
                    padding: '0 12px',
                    backgroundColor: 'var(--panel)',
                    color: 'var(--ink)',
                    border: '1px solid var(--line)',
                    borderRadius: 8
                  }}
                >
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                  Description / Note
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. 50 bags OPC Cement from local distributor"
                  value={expenseDesc}
                  onChange={(e) => setExpenseDesc(e.target.value)}
                  style={{
                    width: '100%',
                    height: 44,
                    fontSize: 14,
                    padding: '0 12px',
                    backgroundColor: 'var(--panel)',
                    color: 'var(--ink)',
                    border: '1px solid var(--line)',
                    borderRadius: 8
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                  Vendor / Contractor
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Sharma Hardware & Building Material"
                  value={expenseVendor}
                  onChange={(e) => setExpenseVendor(e.target.value)}
                  style={{
                    width: '100%',
                    height: 44,
                    fontSize: 14,
                    padding: '0 12px',
                    backgroundColor: 'var(--panel)',
                    color: 'var(--ink)',
                    border: '1px solid var(--line)',
                    borderRadius: 8
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={addingExpense}
              aria-busy={addingExpense}
              className="btn btn-primary"
              style={{
                minHeight: 44,
                fontSize: 14,
                fontWeight: 700,
                marginTop: 4,
                justifyContent: 'center',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                borderRadius: 8
              }}
            >
              {addingExpense ? (
                <>
                  <span className="hl-btn-spinner" aria-hidden="true" />
                  <span>Recording Expense…</span>
                </>
              ) : (
                <>
                  <PlusCircle size={18} />
                  <span>Add Expense to Project</span>
                </>
              )}
            </button>
          </form>
        </div>
        </>
        )}
      </div>
    </div>
  );
};

export default SpentBreakdownModal;
