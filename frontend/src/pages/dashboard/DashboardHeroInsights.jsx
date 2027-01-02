import React, { useMemo, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Sparkles,
  CloudSun,
  ArrowRight,
  Lightbulb
} from 'lucide-react';
import { getLocalStore } from '../../utils/localStore';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const formatFullDate = (date = new Date()) => {
  const dayPart = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' });
  return `${dayPart}, ${weekday}`;
};

const weatherCodeLabel = (code) => {
  if (code === 0) return 'Clear Sky';
  if (code <= 3) return 'Partly Cloudy';
  if (code <= 48) return 'Cloudy / Fog';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Showers';
  return 'Thunderstorm';
};

const DashboardHeroInsights = ({ user, stats }) => {
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return undefined;
    let active = true;
    const timeoutId = window.setTimeout(() => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const { latitude, longitude } = pos.coords;
            const res = await fetch(
              `https://api.open-meteo.com/v1/forecast?latitude=${latitude.toFixed(2)}&longitude=${longitude.toFixed(2)}&current=temperature_2m,weather_code`
            );
            if (!res.ok) return;
            const json = await res.json();
            const temp = json?.current?.temperature_2m;
            const code = json?.current?.weather_code;
            if (active && Number.isFinite(temp)) {
              setWeather({ temp: Math.round(temp), label: weatherCodeLabel(code ?? 0) });
            }
          } catch {
            // Silently skip weather if offline or blocked
          }
        },
        () => {
          // User declined geolocation — omit weather instead of faking a reading
        },
        { timeout: 4000, maximumAge: 600000 }
      );
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, []);

  const firstName = useMemo(() => {
    const raw = user?.fullName || user?.email?.split('@')[0] || 'Team';
    return raw.trim().split(/\s+/)[0];
  }, [user]);

  const { score, statusText, insightText, strokeColor } = useMemo(() => {
    const totalTasks = Number(stats.totalTasks) || 0;
    const completedTasks = Number(stats.completedTasks) || 0;
    const totalProjects = Number(stats.totalProjects) || 0;
    const totalBudget = Number(stats.totalBudget) || 0;
    const totalSpent = Number(stats.totalSpent) || 0;
    const projects = Array.isArray(stats.projectComparison) ? stats.projectComparison : [];

    let storeTasks = [];
    try {
      storeTasks = getLocalStore().tasks || [];
    } catch {
      storeTasks = [];
    }

    const nowMs = Date.now();
    const overdueCount = storeTasks.filter((t) => {
      const st = String(t.status || t.stage || '').toLowerCase();
      if (st === 'done' || st === 'completed' || !t.deadline) return false;
      const d = new Date(`${t.deadline}T23:59:59`);
      return !Number.isNaN(d.getTime()) && d.getTime() < nowMs;
    }).length;

    const overBudgetProj = projects.find((p) => Number(p.spent) > Number(p.allocated) && Number(p.allocated) > 0);
    const highUtilProj = projects.find((p) => Number(p.utilizationPercent) >= 85 && Number(p.utilizationPercent) <= 100);

    // Weighted health score out of 100 using real task, budget & site data
    const taskScore = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 72;
    const budgetRatio = totalBudget > 0 ? totalSpent / totalBudget : 0;
    const budgetScore =
      totalBudget === 0
        ? 70
        : budgetRatio > 1
          ? Math.max(20, 100 - (budgetRatio - 1) * 160)
          : budgetRatio > 0.85
            ? 74
            : 90;

    let computed = totalProjects === 0 ? 50 : Math.round(taskScore * 0.5 + budgetScore * 0.5);
    computed -= Math.min(24, overdueCount * 8);
    if (overBudgetProj) computed -= 12;
    computed = Math.max(15, Math.min(99, computed));

    let label = 'Good chance of on-time delivery';
    let color = 'var(--primary-color)';
    if (totalProjects === 0) {
      label = 'Add a project to start tracking';
      color = 'var(--color-info)';
    } else if (computed >= 82) {
      label = 'Strong delivery trajectory';
      color = 'var(--color-success)';
    } else if (computed < 60) {
      label = 'Needs schedule or budget attention';
      color = 'var(--color-error)';
    }

    let insight = 'Run the AI Estimator to benchmark material quantities and cashflow.';
    if (totalProjects === 0) {
      insight = 'Initialize your first project to unlock live schedule and cost forecasting.';
    } else if (overBudgetProj) {
      insight = `${overBudgetProj.name} has exceeded its allocated budget. Review its Spent Breakdown.`;
    } else if (overdueCount > 0) {
      insight = `${overdueCount} overdue ${overdueCount === 1 ? 'task needs' : 'tasks need'} immediate attention to stay on schedule.`;
    } else if (highUtilProj) {
      insight = `${highUtilProj.name} is at ${highUtilProj.utilizationPercent}% budget utilization. Plan remaining procurement carefully.`;
    } else if (totalTasks > completedTasks) {
      const openCount = totalTasks - completedTasks;
      insight = `${openCount} active ${openCount === 1 ? 'task' : 'tasks'} in progress. Keep milestones updated across linked sites.`;
    } else if (totalTasks > 0 && completedTasks === totalTasks) {
      insight = 'All scheduled tasks are completed and budgets remain within authorized limits.';
    }

    return { score: computed, statusText: label, insightText: insight, strokeColor: color };
  }, [stats]);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashLen = (score / 100) * circumference;

  return (
    <section className="dash-hero-card" aria-label="Welcome banner and AI project insights">
      <div className="dash-hero-bg" aria-hidden="true">
        <img
          src="/images/dashboard-hero-engineer.jpg"
          alt=""
          className="dash-hero-img"
        />
        <div className="dash-hero-scrim" />
      </div>

      <div className="dash-hero-content">
        {/* Left Greeting */}
        <div className="dash-hero-greet">
          <h2 className="dash-hero-title">
            {getGreeting()}, {firstName}!
          </h2>
          <p className="dash-hero-sub">
            Here&apos;s what&apos;s happening across your projects today.
          </p>

          <div className="dash-hero-meta-row">
            <span className="dash-hero-meta-item">
              <Calendar size={14} strokeWidth={1.9} aria-hidden="true" />
              <span>{formatFullDate()}</span>
            </span>
            {weather && (
              <span className="dash-hero-meta-item">
                <CloudSun size={14} strokeWidth={1.9} aria-hidden="true" />
                <span>
                  {weather.temp}°C · {weather.label}
                </span>
              </span>
            )}
          </div>

          <span className="dash-hero-live-pill">
            <span className="dash-hero-live-dot" aria-hidden="true" />
            <span>Live Data</span>
          </span>
        </div>

        {/* Right AI Insights Inset Card */}
        <div className="dash-insight-card">
          <div className="dash-insight-head">
            <Sparkles size={15} strokeWidth={2} className="is-copper" aria-hidden="true" />
            <span>AI Project Insights</span>
          </div>

          <div className="dash-insight-score-row">
            <svg
              viewBox="0 0 92 92"
              className="dash-insight-ring"
              role="img"
              aria-label={`Project health score ${score} out of 100`}
            >
              <circle
                cx="46"
                cy="46"
                r={radius}
                fill="none"
                stroke="var(--grid-line)"
                strokeWidth="8"
              />
              <g transform="rotate(-90 46 46)">
                <circle
                  cx="46"
                  cy="46"
                  r={radius}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${dashLen} ${circumference}`}
                  className="motion-pie-segment"
                />
              </g>
              <text
                x="46"
                y="45"
                textAnchor="middle"
                fill="var(--text-primary)"
                fontSize="20"
                fontWeight="700"
                className="dash-pie-center-value"
              >
                {score}
              </text>
              <text
                x="46"
                y="60"
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="10"
              >
                /100
              </text>
            </svg>

            <div className="dash-insight-score-copy">
              <div className="dash-insight-score-title">Project Health Score</div>
              <div className="dash-insight-score-sub">{statusText}</div>
            </div>
          </div>

          <div className="dash-insight-tip">
            <span className="dash-insight-tip-icon" aria-hidden="true">
              <Lightbulb size={13} strokeWidth={2} />
            </span>
            <div>
              <strong>Key Insight</strong>
              <p>{insightText}</p>
            </div>
          </div>

          <Link to="/calculators?tab=ai_estimator" className="dash-insight-cta">
            <span>View Full AI Analysis</span>
            <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default DashboardHeroInsights;
