import React, { useState } from 'react';
import { TrendingUp } from 'lucide-react';

const ExpenditureTrendChart = ({ monthlyData = [] }) => {
  const [activeHoverPoint, setActiveHoverPoint] = useState(null);

  const svgWidth = 600;
  const svgHeight = 200;
  const padLeft = 52;
  const padRight = 24;
  const padTop = 26;
  const padBottom = 32;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const hasData = Array.isArray(monthlyData) && monthlyData.length > 0;
  const rawMaxSpent = hasData ? Math.max(...monthlyData.map((d) => Number(d.spent) || 0), 1) : 10;
  const maxVal = Math.ceil(rawMaxSpent * 1.25) || 10;

  const peakVal = hasData ? Math.max(...monthlyData.map((d) => Number(d.spent) || 0)) : 0;
  const avgVal = hasData
    ? monthlyData.reduce((sum, d) => sum + (Number(d.spent) || 0), 0) / monthlyData.length
    : 0;
  const latestItem = hasData ? monthlyData[monthlyData.length - 1] : null;

  const gridValues = [
    0,
    parseFloat((maxVal * 0.33).toFixed(1)),
    parseFloat((maxVal * 0.66).toFixed(1)),
    maxVal
  ];

  const points = monthlyData.map((d, index) => {
    const divisor = Math.max(1, monthlyData.length - 1);
    const x = monthlyData.length === 1 ? padLeft + plotW / 2 : padLeft + index * (plotW / divisor);
    const spentVal = Number(d.spent) || 0;
    const y = padTop + plotH - (spentVal / maxVal) * plotH;
    return { x, y, ...d, spent: spentVal };
  });

  const pathD =
    points.length > 0
      ? points.reduce(
        (acc, point, i) => (i === 0 ? `M ${point.x} ${point.y}` : `${acc} L ${point.x} ${point.y}`),
        ''
      )
      : '';

  const areaD =
    points.length > 0
      ? `${pathD} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`
      : '';

  const activePoint = activeHoverPoint !== null ? points[activeHoverPoint] : null;
  const tooltipWidth = 96;
  const tooltipHeight = 32;
  const tooltipX = activePoint
    ? Math.min(Math.max(activePoint.x - tooltipWidth / 2, 4), svgWidth - tooltipWidth - 4)
    : 0;
  const tooltipY = activePoint
    ? activePoint.y - tooltipHeight - 10 < 2
      ? activePoint.y + 12
      : activePoint.y - tooltipHeight - 10
    : 0;

  return (
    <section className="dash-panel" aria-label="Monthly expenditure trend">
      <div className="dash-panel-header">
        <div className="dash-panel-heading">
          <h2 className="dash-panel-title">
            <TrendingUp size={18} strokeWidth={1.85} className="is-copper" aria-hidden="true" />
            Monthly Expenditure Trend
          </h2>
          <p className="dash-panel-subtitle">Monthly spending trajectory (₹ Lakhs)</p>
        </div>
        <span className="dash-pill is-info">2026 FY</span>
      </div>

      {hasData ? (
        <>
          <div className="dash-chart-meta">
            <div className="dash-chart-stat">
              <span className="dash-chart-stat-label">Latest ({latestItem?.month})</span>
              <span className="dash-chart-stat-value">
                ₹{(Number(latestItem?.spent) || 0).toFixed(2)}L
              </span>
            </div>
            <div className="dash-chart-stat">
              <span className="dash-chart-stat-label">Monthly Avg</span>
              <span className="dash-chart-stat-value">₹{avgVal.toFixed(2)}L</span>
            </div>
            <div className="dash-chart-stat">
              <span className="dash-chart-stat-label">Peak</span>
              <span className="dash-chart-stat-value">₹{peakVal.toFixed(2)}L</span>
            </div>
          </div>

          <div className="dash-chart-canvas">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="dash-chart-svg"
              role="img"
              aria-label="Line chart showing monthly expenditure in lakhs"
            >
              <defs>
                <linearGradient id="dashExpenditureArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary-color)" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="var(--primary-color)" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines & Y-Axis Labels */}
              {gridValues.map((val, idx) => {
                const y = padTop + plotH - (val / maxVal) * plotH;
                return (
                  <g key={idx}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={svgWidth - padRight}
                      y2={y}
                      stroke="var(--grid-line)"
                      strokeDasharray={idx === 0 ? undefined : '4 4'}
                    />
                    <text
                      x={padLeft - 10}
                      y={y + 3.5}
                      fill="var(--text-dim)"
                      fontSize="10.5"
                      textAnchor="end"
                    >
                      ₹{val}L
                    </text>
                  </g>
                );
              })}

              {/* Hover Vertical Reference Line */}
              {activePoint && (
                <line
                  x1={activePoint.x}
                  y1={padTop}
                  x2={activePoint.x}
                  y2={padTop + plotH}
                  stroke="var(--border-strong)"
                  strokeDasharray="3 3"
                />
              )}

              {/* Subtle Area Fill */}
              {areaD && <path d={areaD} fill="url(#dashExpenditureArea)" className="motion-chart-area" />}

              {/* Trend Stroke */}
              {pathD && (
                <path
                  d={pathD}
                  pathLength="1"
                  fill="none"
                  stroke="var(--primary-color)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="motion-chart-line"
                />
              )}

              {/* Data Nodes & X-Axis Labels */}
              {points.map((pt, idx) => {
                const isActive = activeHoverPoint === idx;
                return (
                  <g key={idx}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 6 : 4.25}
                      fill={isActive ? 'var(--primary-color)' : 'var(--bg-card-solid)'}
                      stroke="var(--primary-color)"
                      strokeWidth={isActive ? 2.5 : 2}
                      className="dash-chart-node"
                      tabIndex={0}
                      aria-label={`${pt.month}: ₹${pt.spent.toFixed(2)} lakhs`}
                      onMouseEnter={() => setActiveHoverPoint(idx)}
                      onMouseLeave={() => setActiveHoverPoint(null)}
                      onFocus={() => setActiveHoverPoint(idx)}
                      onBlur={() => setActiveHoverPoint(null)}
                    />
                    <text
                      x={pt.x}
                      y={svgHeight - 10}
                      fill={isActive ? 'var(--text-primary)' : 'var(--text-dim)'}
                      fontWeight={isActive ? '600' : '400'}
                      fontSize="11"
                      textAnchor="middle"
                    >
                      {pt.month}
                    </text>
                  </g>
                );
              })}

              {/* Clamped Active Tooltip */}
              {activePoint && (
                <g pointerEvents="none" className="motion-chart-tooltip">
                  <rect
                    x={tooltipX}
                    y={tooltipY}
                    width={tooltipWidth}
                    height={tooltipHeight}
                    rx="6"
                    fill="var(--tooltip-bg)"
                  />
                  <text
                    x={tooltipX + tooltipWidth / 2}
                    y={tooltipY + 13}
                    fill="var(--tooltip-text)"
                    opacity="0.72"
                    fontSize="9.5"
                    textAnchor="middle"
                  >
                    {activePoint.month}
                  </text>
                  <text
                    x={tooltipX + tooltipWidth / 2}
                    y={tooltipY + 26}
                    fill="var(--tooltip-text)"
                    fontSize="11"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    ₹{activePoint.spent.toFixed(2)}L
                  </text>
                </g>
              )}
            </svg>
          </div>
        </>
      ) : (
        <div className="dash-empty">
          <TrendingUp size={28} strokeWidth={1.5} aria-hidden="true" />
          <p className="dash-empty-title">No expenditure data recorded</p>
          <p className="dash-empty-desc">
            Save material estimations or cost projections to populate the trend chart.
          </p>
        </div>
      )}
    </section>
  );
};

export default ExpenditureTrendChart;
