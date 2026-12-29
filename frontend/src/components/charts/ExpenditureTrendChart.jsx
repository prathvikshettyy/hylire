import React, { useState } from 'react';
import { TrendingUp } from 'lucide-react';

const ExpenditureTrendChart = ({ monthlyData = [] }) => {
  const [activeHoverPoint, setActiveHoverPoint] = useState(null);

  const svgWidth = 600;
  const svgHeight = 180;
  const padding = 35;

  const rawMaxSpent =
    monthlyData.length > 0 ? Math.max(...monthlyData.map((d) => Number(d.spent) || 0), 1) : 10;
  const maxVal = Math.ceil(rawMaxSpent * 1.25) || 10;

  const gridValues = [
    0,
    parseFloat((maxVal * 0.33).toFixed(1)),
    parseFloat((maxVal * 0.66).toFixed(1)),
    maxVal
  ];

  const points = monthlyData.map((d, index) => {
    const divisor = Math.max(1, monthlyData.length - 1);
    const x = padding + index * ((svgWidth - padding * 2) / divisor);
    const spentVal = Number(d.spent) || 0;
    const y = svgHeight - padding - (spentVal / maxVal) * (svgHeight - padding * 2);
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
      ? `${pathD} L ${points[points.length - 1].x} ${svgHeight - padding} L ${points[0].x} ${svgHeight - padding} Z`
      : '';

  return (
    <div className="card" style={{ position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div>
          <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrendingUp size={18} style={{ color: 'var(--primary-color)' }} />
            Monthly Expenditure Trend (₹ Lakhs)
          </h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-success)', fontWeight: 600 }}>
            Live Database Telemetry
          </span>
        </div>
        <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>
          2026 Financial Year
        </span>
      </div>

      {monthlyData.length > 0 ? (
        <div style={{ width: '100%', overflowX: 'auto', position: 'relative' }}>
          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
            <defs>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary-color)" stopOpacity="0.35" />
                <stop offset="100%" stopColor="var(--primary-color)" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Background Grid Lines */}
            {gridValues.map((val, idx) => {
              const y = svgHeight - padding - (val / maxVal) * (svgHeight - padding * 2);
              return (
                <g key={idx}>
                  <line
                    x1={padding}
                    y1={y}
                    x2={svgWidth - padding}
                    y2={y}
                    stroke="var(--grid-line)"
                    strokeDasharray="4 4"
                  />
                  <text x={padding - 8} y={y + 3} fill="var(--text-dim)" fontSize="10" textAnchor="end">
                    ₹{val}L
                  </text>
                </g>
              );
            })}

            {/* Area Fill */}
            {areaD && <path d={areaD} fill="url(#areaGradient)" />}

            {/* Smooth Trend Line */}
            {pathD && (
              <path
                d={pathD}
                fill="none"
                stroke="var(--primary-color)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Data Nodes */}
            {points.map((pt, idx) => (
              <g key={idx}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={activeHoverPoint === idx ? '7' : '5'}
                  fill="var(--bg-card-solid)"
                  stroke="var(--primary-color)"
                  strokeWidth="3"
                  style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseEnter={() => setActiveHoverPoint(idx)}
                  onMouseLeave={() => setActiveHoverPoint(null)}
                />
                <text x={pt.x} y={svgHeight - 8} fill="var(--text-muted)" fontSize="11" textAnchor="middle">
                  {pt.month}
                </text>

                {activeHoverPoint === idx && (
                  <g>
                    <rect
                      x={pt.x - 40}
                      y={pt.y - 35}
                      width="80"
                      height="24"
                      rx="6"
                      fill="var(--tooltip-bg)"
                      stroke="var(--primary-color)"
                      strokeWidth="1"
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 19}
                      fill="var(--tooltip-text)"
                      fontSize="11"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      ₹{pt.spent.toFixed(2)}L
                    </text>
                  </g>
                )}
              </g>
            ))}
          </svg>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 180,
            color: 'var(--text-dim)',
            textAlign: 'center',
            gap: 8
          }}
        >
          <TrendingUp size={36} style={{ opacity: 0.4 }} />
          <p style={{ fontSize: '0.85rem' }}>No expenditure data recorded for graph timeline.</p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Save material estimations or cost projections to render live trend curves.
          </p>
        </div>
      )}
    </div>
  );
};

export default ExpenditureTrendChart;
