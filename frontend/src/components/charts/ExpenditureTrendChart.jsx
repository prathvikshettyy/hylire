import React, { useState } from 'react';
import { BarChart3 } from 'lucide-react';

const topRoundedBarPath = (x, y, w, h, r) => {
  if (h <= 0) return '';
  const radius = Math.min(r, w / 2, h);
  return [
    `M ${x} ${y + h}`,
    `L ${x} ${y + radius}`,
    `Q ${x} ${y} ${x + radius} ${y}`,
    `L ${x + w - radius} ${y}`,
    `Q ${x + w} ${y} ${x + w} ${y + radius}`,
    `L ${x + w} ${y + h}`,
    'Z'
  ].join(' ');
};

const ExpenditureTrendChart = ({ monthlyData = [] }) => {
  const [activeBarIdx, setActiveBarIdx] = useState(null);

  const svgWidth = 600;
  const svgHeight = 200;
  const padLeft = 52;
  const padRight = 24;
  const padTop = 30;
  const padBottom = 32;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;
  const baselineY = padTop + plotH;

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

  const slotW = hasData ? plotW / monthlyData.length : plotW;
  const barW = Math.min(44, Math.max(16, slotW * 0.56));

  const bars = monthlyData.map((d, index) => {
    const spentVal = Math.max(0, Number(d.spent) || 0);
    const slotX = padLeft + index * slotW;
    const centerX = slotX + slotW / 2;
    const x = centerX - barW / 2;
    const barH = spentVal > 0 ? Math.max(4, (spentVal / maxVal) * plotH) : 0;
    const y = baselineY - barH;
    return {
      ...d,
      spent: spentVal,
      slotX,
      slotW,
      centerX,
      x,
      y,
      barH
    };
  });

  const activeBar = activeBarIdx !== null ? bars[activeBarIdx] : null;
  const tooltipWidth = 96;
  const tooltipHeight = 32;
  const tooltipX = activeBar
    ? Math.min(Math.max(activeBar.centerX - tooltipWidth / 2, 4), svgWidth - tooltipWidth - 4)
    : 0;
  const tooltipAnchorY = activeBar ? Math.min(activeBar.y, baselineY - 6) : baselineY;
  const tooltipY = Math.max(2, tooltipAnchorY - tooltipHeight - 10);

  return (
    <section className="dash-panel" aria-label="Monthly expenditure trend">
      <div className="dash-panel-header">
        <div className="dash-panel-heading">
          <h2 className="dash-panel-title">
            <BarChart3 size={18} strokeWidth={1.85} className="is-copper" aria-hidden="true" />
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
              aria-label="Bar chart showing monthly expenditure in lakhs"
            >
              <defs>
                <linearGradient id="dashExpenditureBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary-color)" stopOpacity="0.98" />
                  <stop offset="100%" stopColor="var(--primary-color)" stopOpacity="0.68" />
                </linearGradient>
                <linearGradient id="dashExpenditureBarActive" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary-color)" stopOpacity="1" />
                  <stop offset="100%" stopColor="var(--primary-color)" stopOpacity="0.82" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines & Y-Axis Labels */}
              {gridValues.map((val, idx) => {
                const y = baselineY - (val / maxVal) * plotH;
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

              {/* Bars & X-Axis Labels */}
              {bars.map((bar, idx) => {
                const isActive = activeBarIdx === idx;
                const isDimmed = activeBarIdx !== null && !isActive;
                return (
                  <g
                    key={`${bar.month}-${idx}`}
                    tabIndex={0}
                    role="graphics-symbol"
                    aria-label={`${bar.month}: ₹${bar.spent.toFixed(2)} lakhs`}
                    style={{ outline: 'none', cursor: 'pointer' }}
                    onMouseEnter={() => setActiveBarIdx(idx)}
                    onMouseLeave={() => setActiveBarIdx(null)}
                    onFocus={() => setActiveBarIdx(idx)}
                    onBlur={() => setActiveBarIdx(null)}
                  >
                    {/* Subtle Column Hover Highlight */}
                    {isActive && (
                      <rect
                        x={bar.slotX + 3}
                        y={padTop}
                        width={Math.max(0, bar.slotW - 6)}
                        height={plotH}
                        rx="6"
                        fill="var(--primary-color)"
                        opacity="0.06"
                      />
                    )}

                    {/* Full-slot Hit Target */}
                    <rect
                      x={bar.slotX}
                      y={padTop}
                      width={bar.slotW}
                      height={plotH + padBottom}
                      fill="transparent"
                    />

                    {/* Bar Column or Baseline Stub for Zero Spend */}
                    {bar.spent > 0 ? (
                      <path
                        d={topRoundedBarPath(bar.x, bar.y, barW, bar.barH, 6)}
                        fill={isActive ? 'url(#dashExpenditureBarActive)' : 'url(#dashExpenditureBar)'}
                        className="motion-chart-bar"
                        style={{
                          opacity: isDimmed ? 0.42 : 1,
                          animationDelay: `${idx * 35}ms`
                        }}
                      />
                    ) : (
                      <rect
                        x={bar.x}
                        y={baselineY - 2.5}
                        width={barW}
                        height={2.5}
                        rx="1.25"
                        fill="var(--border-strong)"
                        style={{ opacity: isActive ? 0.9 : 0.45 }}
                      />
                    )}

                    {/* Value label above non-zero bar when tooltip isn't covering it */}
                    {bar.spent > 0 && !isActive && (
                      <text
                        x={bar.centerX}
                        y={Math.max(12, bar.y - 7)}
                        fill="var(--text-secondary)"
                        fontSize="10"
                        fontWeight="600"
                        textAnchor="middle"
                        style={{ opacity: isDimmed ? 0.45 : 1 }}
                      >
                        ₹{bar.spent.toFixed(1)}L
                      </text>
                    )}

                    <text
                      x={bar.centerX}
                      y={svgHeight - 10}
                      fill={isActive ? 'var(--text-primary)' : 'var(--text-dim)'}
                      fontWeight={isActive ? '600' : '400'}
                      fontSize="11"
                      textAnchor="middle"
                    >
                      {bar.month}
                    </text>
                  </g>
                );
              })}

              {/* Clamped Active Tooltip */}
              {activeBar && (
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
                    {activeBar.month}
                  </text>
                  <text
                    x={tooltipX + tooltipWidth / 2}
                    y={tooltipY + 26}
                    fill="var(--tooltip-text)"
                    fontSize="11"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    ₹{activeBar.spent.toFixed(2)}L
                  </text>
                </g>
              )}
            </svg>
          </div>
        </>
      ) : (
        <div className="dash-empty">
          <BarChart3 size={28} strokeWidth={1.5} aria-hidden="true" />
          <p className="dash-empty-title">No expenditure data recorded</p>
          <p className="dash-empty-desc">
            Save material estimations or cost projections to populate the expenditure chart.
          </p>
        </div>
      )}
    </section>
  );
};

export default ExpenditureTrendChart;
