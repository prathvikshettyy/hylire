import React from 'react';

export const Skeleton = ({
  width = '100%',
  height = 14,
  radius = 'var(--radius-sm)',
  className = '',
  style = {}
}) => (
  <span
    aria-hidden="true"
    className={`hl-skeleton ${className}`}
    style={{
      width,
      height,
      borderRadius: radius,
      display: 'block',
      ...style
    }}
  />
);

export const DashboardSkeleton = () => (
  <div className="dash-view" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }} aria-label="Loading dashboard">
    <div className="dash-kpi-grid">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="dash-kpi-card">
          <div className="dash-kpi-top">
            <Skeleton width="58%" height={12} />
            <Skeleton width={32} height={32} radius="var(--radius-md)" />
          </div>
          <Skeleton width="46%" height={26} />
          <Skeleton width="72%" height={8} radius="var(--radius-full)" />
        </div>
      ))}
    </div>
    <div className="dash-grid-2">
      {[0, 1].map((i) => (
        <div key={i} className="dash-panel">
          <Skeleton width="42%" height={18} />
          <Skeleton width="62%" height={12} />
          <Skeleton width="100%" height={160} radius="var(--radius-md)" />
        </div>
      ))}
    </div>
  </div>
);

export const CardGridSkeleton = ({ count = 4, className = 'ops-grid' }) => (
  <div className={className} aria-label="Loading items">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="ops-card">
        <div className="ops-card-body">
          <div className="ops-card-head">
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <Skeleton width="34%" height={10} />
              <Skeleton width="68%" height={18} />
            </div>
            <Skeleton width={68} height={22} radius="var(--radius-full)" />
          </div>
          <Skeleton width="90%" height={12} />
          <Skeleton width="100%" height={68} radius="var(--radius-md)" />
          <Skeleton width="54%" height={11} />
        </div>
        <div className="ops-card-footer">
          <Skeleton width={110} height={30} radius="var(--radius-sm)" />
          <Skeleton width={64} height={30} radius="var(--radius-sm)" />
        </div>
      </div>
    ))}
  </div>
);

export const DocumentListSkeleton = ({ rows = 4 }) => (
  <div className="doc-list" aria-label="Loading documents">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="doc-row">
        <div className="doc-row-main">
          <Skeleton width={40} height={40} radius="var(--radius-md)" />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
            <Skeleton width="52%" height={14} />
            <div style={{ display: 'flex', gap: 8 }}>
              <Skeleton width={64} height={16} radius="var(--radius-full)" />
              <Skeleton width={46} height={12} />
              <Skeleton width={96} height={12} />
            </div>
          </div>
        </div>
        <div className="doc-row-actions">
          <Skeleton width={76} height={30} radius="var(--radius-sm)" />
          <Skeleton width={88} height={30} radius="var(--radius-sm)" />
        </div>
      </div>
    ))}
  </div>
);

export const TaskBoardSkeleton = () => (
  <div className="tsk-board" aria-label="Loading tasks">
    {Array.from({ length: 4 }).map((_, colIdx) => (
      <div key={colIdx} className="tsk-column">
        <div className="tsk-col-header">
          <Skeleton width="48%" height={14} />
          <Skeleton width={24} height={18} radius="var(--radius-full)" />
        </div>
        <div className="tsk-col-body">
          {[0, 1].map((cIdx) => (
            <div key={cIdx} className="tsk-card" style={{ cursor: 'default' }}>
              <Skeleton width={52} height={16} radius="var(--radius-full)" />
              <Skeleton width="82%" height={15} />
              <Skeleton width="66%" height={11} />
              <Skeleton width="44%" height={11} />
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export default Skeleton;
