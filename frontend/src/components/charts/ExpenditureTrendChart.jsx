import React, { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { getLocalStore } from '../../utils/localStore';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const PERIOD_OPTIONS = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'yearly', label: 'Yearly' }
];
const BASE_YEARS = [2025, 2026, 2027];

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

const toIsoDayKey = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const getWeekStart = (date) => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diff = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - diff);
  return d;
};

const ExpenditureTrendChart = ({ monthlyData = [], statsVersion }) => {
  const currentYear = new Date().getFullYear();
  const [granularity, setGranularity] = useState('monthly');
  const [selectedYear, setSelectedYear] = useState(
    BASE_YEARS.includes(currentYear) ? currentYear : 2027
  );
  const [activeBarIdx, setActiveBarIdx] = useState(null);

  // Pull timestamped expenditure records synced into localStore by monitoringService
  const entries = useMemo(() => {
    try {
      const store = getLocalStore();
      const out = [];
      const push = (item, amt) => {
        const val = parseFloat(amt) || 0;
        if (val <= 0) return;
        const dt = new Date(item.date || item.createdAt || Date.now());
        if (Number.isNaN(dt.getTime())) return;
        out.push({ date: dt, lakhs: val / 100000 });
      };
      (store.expenses || []).forEach((e) => push(e, e.amount));
      (store.materials || []).forEach((m) => push(m, m.totalCost));
      (store.costEstimations || []).forEach((c) => push(c, c.totalEstimatedCost || c.totalCost));
      return out;
    } catch {
      return [];
    }
  }, [monthlyData, statsVersion]);

  // Always include 2025, 2026, 2027 plus any additional years found in data or current year
  const availableYears = useMemo(() => {
    const set = new Set([...BASE_YEARS, currentYear]);
    entries.forEach((e) => set.add(e.date.getFullYear()));
    return Array.from(set).sort((a, b) => a - b);
  }, [entries, currentYear]);

  const seriesData = useMemo(() => {
    if (entries.length === 0 && granularity === 'monthly' && Array.isArray(monthlyData) && monthlyData.length > 0) {
      return monthlyData.map((d) => ({
        month: d.month,
        label: d.month,
        spent: Math.max(0, Number(d.spent) || 0)
      }));
    }

    if (granularity === 'yearly') {
      const map = new Map();
      availableYears.forEach((yr) => map.set(yr, 0));
      entries.forEach((e) => {
        const yr = e.date.getFullYear();
        map.set(yr, (map.get(yr) || 0) + e.lakhs);
      });
      return availableYears.map((yr) => ({
        month: String(yr),
        label: String(yr),
        yearValue: yr,
        spent: parseFloat((map.get(yr) || 0).toFixed(2))
      }));
    }

    if (granularity === 'monthly') {
      const totals = new Array(12).fill(0);
      entries.forEach((e) => {
        if (e.date.getFullYear() === selectedYear) {
          totals[e.date.getMonth()] += e.lakhs;
        }
      });
      return MONTH_NAMES.map((name, idx) => ({
        month: name,
        label: `${name} ${selectedYear}`,
        spent: parseFloat(totals[idx].toFixed(2))
      }));
    }

    const now = new Date();
    const anchor =
      selectedYear === currentYear
        ? new Date(now.getFullYear(), now.getMonth(), now.getDate())
        : new Date(selectedYear, 11, 31);

    if (granularity === 'weekly') {
      const weekCount = 8;
      const latestWeekStart = getWeekStart(anchor);
      const buckets = [];
      const idxMap = new Map();
      for (let i = weekCount - 1; i >= 0; i -= 1) {
        const ws = new Date(latestWeekStart);
        ws.setDate(ws.getDate() - i * 7);
        const key = toIsoDayKey(ws);
        const shortLabel = ws.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
        idxMap.set(key, buckets.length);
        buckets.push({
          month: shortLabel,
          label: `Week of ${shortLabel} ${ws.getFullYear()}`,
          spent: 0
        });
      }
      entries.forEach((e) => {
        const key = toIsoDayKey(getWeekStart(e.date));
        const bIdx = idxMap.get(key);
        if (bIdx !== undefined) buckets[bIdx].spent += e.lakhs;
      });
      return buckets.map((b) => ({ ...b, spent: parseFloat(b.spent.toFixed(2)) }));
    }

    // Daily (last 7 days up to anchor date)
    const buckets = [];
    const idxMap = new Map();
    for (let i = 6; i >= 0; i -= 1) {
      const day = new Date(anchor);
      day.setDate(day.getDate() - i);
      const key = toIsoDayKey(day);
      const shortLabel = day.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
      idxMap.set(key, buckets.length);
      buckets.push({
        month: shortLabel,
        label: `${shortLabel} ${day.getFullYear()}`,
        spent: 0
      });
    }
    entries.forEach((e) => {
      const key = toIsoDayKey(e.date);
      const bIdx = idxMap.get(key);
      if (bIdx !== undefined) buckets[bIdx].spent += e.lakhs;
    });
    return buckets.map((b) => ({ ...b, spent: parseFloat(b.spent.toFixed(2)) }));
  }, [entries, granularity, selectedYear, availableYears, monthlyData, currentYear]);

  const titleByPeriod = {
    daily: 'Daily Expenditure Trend',
    weekly: 'Weekly Expenditure Trend',
    monthly: 'Monthly Expenditure Trend',
    yearly: 'Yearly Expenditure Trend'
  };
  const avgLabelByPeriod = {
    daily: 'Daily Avg',
    weekly: 'Weekly Avg',
    monthly: 'Monthly Avg',
    yearly: 'Yearly Avg'
  };
  const subtitleByPeriod = {
    daily: `Last 7 days ending ${selectedYear === currentYear ? 'today' : `31 Dec ${selectedYear}`} (₹ Lakhs)`,
    weekly: `Last 8 weeks (${selectedYear}) spending trajectory (₹ Lakhs)`,
    monthly: `Jan–Dec ${selectedYear} spending trajectory (₹ Lakhs)`,
    yearly: `Multi-year spending comparison (${availableYears[0]}–${availableYears[availableYears.length - 1]}) (₹ Lakhs)`
  };

  const svgWidth = 600;
  const svgHeight = 200;
  const padLeft = 52;
  const padRight = 24;
  const padTop = 30;
  const padBottom = 32;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;
  const baselineY = padTop + plotH;

  const hasData = seriesData.length > 0;
  const rawMaxSpent = hasData ? Math.max(...seriesData.map((d) => Number(d.spent) || 0), 1) : 10;
  const maxVal = Math.ceil(rawMaxSpent * 1.25) || 10;

  const peakVal = hasData ? Math.max(...seriesData.map((d) => Number(d.spent) || 0)) : 0;
  const avgVal = hasData
    ? seriesData.reduce((sum, d) => sum + (Number(d.spent) || 0), 0) / seriesData.length
    : 0;
  const latestItem = hasData ? seriesData[seriesData.length - 1] : null;

  const gridValues = [
    0,
    parseFloat((maxVal * 0.33).toFixed(1)),
    parseFloat((maxVal * 0.66).toFixed(1)),
    maxVal
  ];

  const slotW = hasData ? plotW / seriesData.length : plotW;
  const barW = Math.min(44, Math.max(14, slotW * 0.58));

  const bars = seriesData.map((d, index) => {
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
  const tooltipWidth = 112;
  const tooltipHeight = 32;
  const tooltipX = activeBar
    ? Math.min(Math.max(activeBar.centerX - tooltipWidth / 2, 4), svgWidth - tooltipWidth - 4)
    : 0;
  const tooltipAnchorY = activeBar ? Math.min(activeBar.y, baselineY - 6) : baselineY;
  const tooltipY = Math.max(2, tooltipAnchorY - tooltipHeight - 10);

  return (
    <section className="dash-panel" aria-label={titleByPeriod[granularity]}>
      <div className="dash-panel-header dash-trend-header">
        <div className="dash-panel-heading">
          <h2 className="dash-panel-title">
            <BarChart3 size={18} strokeWidth={1.85} className="is-copper" aria-hidden="true" />
            {titleByPeriod[granularity]}
          </h2>
          <p className="dash-panel-subtitle">{subtitleByPeriod[granularity]}</p>
        </div>

        <div className="dash-trend-controls">
          <div className="dash-period-toggle" role="tablist" aria-label="Expenditure period">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={granularity === opt.key}
                className={`dash-period-btn${granularity === opt.key ? ' is-active' : ''}`}
                onClick={() => {
                  setGranularity(opt.key);
                  setActiveBarIdx(null);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {granularity !== 'yearly' && (
            <select
              className="dash-year-select"
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(Number(e.target.value));
                setActiveBarIdx(null);
              }}
              aria-label="Select year"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          )}
        </div>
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
              <span className="dash-chart-stat-label">{avgLabelByPeriod[granularity]}</span>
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
              aria-label={`Bar chart showing ${granularity} expenditure in lakhs`}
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
                const isClickableYear = granularity === 'yearly' && Boolean(bar.yearValue);
                return (
                  <g
                    key={`${granularity}-${selectedYear}-${bar.month}-${idx}`}
                    tabIndex={0}
                    role="graphics-symbol"
                    aria-label={`${bar.label || bar.month}: ₹${bar.spent.toFixed(2)} lakhs${isClickableYear ? '. Click to view monthly breakdown.' : ''}`}
                    style={{ outline: 'none', cursor: 'pointer' }}
                    onMouseEnter={() => setActiveBarIdx(idx)}
                    onMouseLeave={() => setActiveBarIdx(null)}
                    onFocus={() => setActiveBarIdx(idx)}
                    onBlur={() => setActiveBarIdx(null)}
                    onClick={() => {
                      if (isClickableYear) {
                        setSelectedYear(bar.yearValue);
                        setGranularity('monthly');
                        setActiveBarIdx(null);
                      }
                    }}
                  >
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

                    <rect
                      x={bar.slotX}
                      y={padTop}
                      width={bar.slotW}
                      height={plotH + padBottom}
                      fill="transparent"
                    />

                    {bar.spent > 0 ? (
                      <path
                        d={topRoundedBarPath(bar.x, bar.y, barW, bar.barH, 6)}
                        fill={isActive ? 'url(#dashExpenditureBarActive)' : 'url(#dashExpenditureBar)'}
                        className="motion-chart-bar"
                        style={{
                          opacity: isDimmed ? 0.42 : 1,
                          animationDelay: `${idx * 25}ms`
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

                    {bar.spent > 0 && !isActive && (
                      <text
                        x={bar.centerX}
                        y={Math.max(12, bar.y - 7)}
                        fill="var(--text-secondary)"
                        fontSize={seriesData.length > 9 ? '9' : '10'}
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
                      fontSize={seriesData.length > 9 ? '9.8' : '10.5'}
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
                    fontSize="9"
                    textAnchor="middle"
                  >
                    {activeBar.label || activeBar.month}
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
