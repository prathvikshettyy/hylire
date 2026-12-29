import React from 'react';
import { Calendar, Trash, CheckCircle2, Clock, AlertTriangle, Receipt, Edit3 } from 'lucide-react';
import { getProjectSpentDetails } from '../../services/projectService';

const ProjectCard = ({ project, isAuthorized, onViewSpend, onEdit, onDelete }) => {
  const isCompleted = project.status === 'completed';
  const isPlanning = project.status === 'planning';
  const statusColor = isCompleted ? 'var(--success)' : isPlanning ? 'var(--warning)' : 'var(--info)';
  const StatusIcon = isCompleted ? CheckCircle2 : isPlanning ? Clock : AlertTriangle;

  const details = getProjectSpentDetails(project.id);
  const isOverBudget = details.spent > details.allocated && details.allocated > 0;
  const progressPercent = details.percent;

  return (
    <div
      style={{
        backgroundColor: 'var(--panel)',
        border: '2px solid var(--line)',
        borderRadius: 6,
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 16,
        boxShadow: 'none'
      }}
    >
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h3
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 22,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: 'var(--ink)',
              margin: 0
            }}
          >
            {project.name}
          </h3>
          <span
            style={{
              fontSize: 14,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              padding: '2px 8px',
              borderRadius: 6,
              border: `2px solid ${statusColor}`,
              color: statusColor,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4
            }}
          >
            <StatusIcon size={14} />
            {project.status || 'active'}
          </span>
        </div>

        {project.description && (
          <p style={{ color: 'var(--muted)', fontSize: 15, lineHeight: 1.45, marginBottom: 16 }}>
            {project.description}
          </p>
        )}

        {/* DEDICATED BUDGET SPENT SECTION */}
        <div
          style={{
            backgroundColor: 'var(--soft)',
            border: '2px solid var(--line)',
            borderRadius: 6,
            padding: 14,
            marginBottom: 16
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span
              style={{
                fontSize: 14,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                color: 'var(--ink)'
              }}
            >
              Budget &amp; Expenditure
            </span>
            <span
              style={{
                fontSize: 14,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 6,
                border: `2px solid ${isOverBudget ? 'var(--danger)' : 'var(--line)'}`,
                color: isOverBudget ? 'var(--danger)' : 'var(--ink)',
                backgroundColor: 'var(--panel)'
              }}
            >
              {isOverBudget
                ? `Over by ₹${(details.spent - details.allocated).toLocaleString('en-IN')}`
                : `${progressPercent}% utilised`}
            </span>
          </div>

          {/* Progress Bar with Overspend Hazard Stripe */}
          <div
            style={{
              width: '100%',
              height: 12,
              backgroundColor: 'var(--panel)',
              borderRadius: 6,
              border: '2px solid var(--line)',
              overflow: 'hidden',
              position: 'relative',
              marginBottom: 10
            }}
          >
            {isOverBudget ? (
              <div style={{ display: 'flex', width: '100%', height: '100%' }}>
                <div style={{ width: '70%', height: '100%', backgroundColor: 'var(--info)' }} />
                <div className="hazard-stripe" style={{ width: '30%', height: '100%' }} />
              </div>
            ) : (
              <div
                style={{
                  width: `${Math.min(100, progressPercent)}%`,
                  height: '100%',
                  backgroundColor: progressPercent > 85 ? 'var(--warning)' : 'var(--success)',
                  transition: 'width 0.4s ease'
                }}
              />
            )}
          </div>

          {/* 3 Metric Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, textAlign: 'center' }}>
            <div style={{ backgroundColor: 'var(--panel)', padding: '6px 4px', borderRadius: 4, border: '1px solid var(--line)' }}>
              <span style={{ fontSize: 12, color: 'var(--muted)', display: 'block', fontWeight: 600 }}>Allocated</span>
              <strong style={{ fontSize: 14, color: 'var(--ink)' }}>₹{(details.allocated / 100000).toFixed(1)}L</strong>
            </div>
            <div
              style={{
                backgroundColor: 'var(--panel)',
                padding: '6px 4px',
                borderRadius: 4,
                border: `1px solid ${isOverBudget ? 'var(--danger)' : 'var(--line)'}`
              }}
            >
              <span
                style={{
                  fontSize: 12,
                  color: isOverBudget ? 'var(--danger)' : 'var(--muted)',
                  display: 'block',
                  fontWeight: 600
                }}
              >
                Spent
              </span>
              <strong style={{ fontSize: 14, color: isOverBudget ? 'var(--danger)' : 'var(--ink)' }}>
                ₹{(details.spent / 100000).toFixed(1)}L
              </strong>
            </div>
            <div style={{ backgroundColor: 'var(--panel)', padding: '6px 4px', borderRadius: 4, border: '1px solid var(--line)' }}>
              <span style={{ fontSize: 12, color: 'var(--muted)', display: 'block', fontWeight: 600 }}>Remaining</span>
              <strong style={{ fontSize: 14, color: 'var(--ink)' }}>₹{(details.remaining / 100000).toFixed(1)}L</strong>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, color: 'var(--muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={15} style={{ color: 'var(--ink)', flexShrink: 0 }} />
            <span>
              Timeline: {project.startDate || 'N/A'} to {project.endDate || 'N/A'}
            </span>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '2px solid var(--line)',
          paddingTop: 14,
          gap: 8,
          flexWrap: 'wrap'
        }}
      >
        <button
          type="button"
          onClick={() => onViewSpend(project)}
          className="btn btn-secondary"
          style={{
            minHeight: 48,
            padding: '0 16px',
            fontSize: 14,
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6
          }}
        >
          <Receipt size={16} />
          <span>View spent breakdown</span>
        </button>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {isAuthorized && (
            <button
              type="button"
              onClick={() => onEdit(project)}
              className="btn btn-secondary"
              style={{
                minHeight: 48,
                padding: '0 16px',
                fontSize: 14,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              <Edit3 size={16} />
              <span>Edit</span>
            </button>
          )}
          {isAuthorized && (
            <button
              type="button"
              onClick={() => onDelete(project)}
              style={{
                minHeight: 48,
                padding: '0 16px',
                fontSize: 14,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                backgroundColor: 'var(--soft)',
                color: 'var(--danger)',
                border: '2px solid var(--danger)',
                borderRadius: 6,
                cursor: 'pointer'
              }}
            >
              <Trash size={16} />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
