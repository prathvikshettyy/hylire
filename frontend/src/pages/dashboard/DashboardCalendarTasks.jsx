import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight, CheckCircle2, Circle, X } from 'lucide-react';
import { getLocalStore } from '../../utils/localStore';

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

const toDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getPriorityClass = (priority) => {
  const p = String(priority || 'medium').toLowerCase();
  if (p === 'high' || p === 'urgent') return 'is-danger';
  if (p === 'low') return 'is-info';
  return 'is-warning';
};

const getDotColor = (priority, isDone) => {
  if (isDone) return 'var(--color-success)';
  const p = String(priority || 'medium').toLowerCase();
  if (p === 'high' || p === 'urgent') return 'var(--color-error)';
  if (p === 'low') return 'var(--color-info)';
  return 'var(--color-warning)';
};

const DashboardCalendarTasks = ({ stats }) => {
  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKey(today);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState('');

  // Re-read real cached tasks/sites/projects whenever stats update via Supabase sync / Realtime
  const { tasks, siteMap, projectMap } = useMemo(() => {
    try {
      const store = getLocalStore();
      const sMap = new Map();
      (store.sites || []).forEach((s) => sMap.set(s.id, s));
      const pMap = new Map();
      (store.projects || []).forEach((p) => pMap.set(p.id, p));
      return {
        tasks: Array.isArray(store.tasks) ? store.tasks : [],
        siteMap: sMap,
        projectMap: pMap
      };
    } catch {
      return { tasks: [], siteMap: new Map(), projectMap: new Map() };
    }
  }, [stats]);

  // Build MON-SUN calendar cells
  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells = [];
    for (let i = startOffset - 1; i >= 0; i -= 1) {
      const d = new Date(viewYear, viewMonth - 1, daysInPrevMonth - i);
      cells.push({ date: d, key: toDateKey(d), inMonth: false });
    }
    for (let dNum = 1; dNum <= daysInMonth; dNum += 1) {
      const d = new Date(viewYear, viewMonth, dNum);
      cells.push({ date: d, key: toDateKey(d), inMonth: true });
    }
    while (cells.length % 7 !== 0) {
      const nextDay = cells.length - (startOffset + daysInMonth) + 1;
      const d = new Date(viewYear, viewMonth + 1, nextDay);
      cells.push({ date: d, key: toDateKey(d), inMonth: false });
    }
    return cells;
  }, [viewYear, viewMonth]);

  // Map YYYY-MM-DD -> up to 3 indicator dot colors from real tasks
  const dotsByDate = useMemo(() => {
    const map = new Map();
    tasks.forEach((t) => {
      if (!t.deadline) return;
      const key = String(t.deadline).slice(0, 10);
      const st = String(t.status || t.stage || '').toLowerCase();
      const isDone = st === 'done' || st === 'completed';
      const arr = map.get(key) || [];
      if (arr.length < 3) {
        arr.push(getDotColor(t.priority, isDone));
      }
      map.set(key, arr);
    });
    return map;
  }, [tasks]);

  const displayedTasks = useMemo(() => {
    const filtered = selectedDateKey
      ? tasks.filter((t) => String(t.deadline || '').slice(0, 10) === selectedDateKey)
      : tasks;

    return [...filtered]
      .sort((a, b) => {
        const aDone = ['done', 'completed'].includes(String(a.status || a.stage || '').toLowerCase());
        const bDone = ['done', 'completed'].includes(String(b.status || b.stage || '').toLowerCase());
        if (aDone !== bDone) return aDone ? 1 : -1;
        return String(a.deadline || '9999-99-99').localeCompare(String(b.deadline || '9999-99-99'));
      })
      .slice(0, 4);
  }, [tasks, selectedDateKey]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  const shiftMonth = (delta) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <aside className="dash-side-col" aria-label="Schedule calendar and tasks">
      {/* Calendar Card */}
      <div className="dash-panel dash-cal-card">
        <div className="dash-cal-head">
          <h2 className="dash-cal-title">Calendar</h2>
          <div className="dash-cal-nav">
            <button
              type="button"
              className="dash-cal-arrow"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="dash-cal-month">{monthLabel}</span>
            <button
              type="button"
              className="dash-cal-arrow"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div className="dash-cal-grid">
          {WEEKDAYS.map((wd) => (
            <span key={wd} className="dash-cal-weekday">
              {wd}
            </span>
          ))}
          {calendarCells.map((cell) => {
            const isToday = cell.key === todayKey;
            const isSelected = cell.key === selectedDateKey;
            const dots = dotsByDate.get(cell.key) || [];
            return (
              <button
                key={cell.key}
                type="button"
                className={`dash-cal-day${cell.inMonth ? '' : ' is-muted'}${isToday ? ' is-today' : ''}${isSelected ? ' is-selected' : ''}`}
                onClick={() => setSelectedDateKey((curr) => (curr === cell.key ? '' : cell.key))}
                aria-label={`${cell.key}${dots.length ? `, ${dots.length} task deadline(s)` : ''}`}
                aria-pressed={isSelected}
              >
                <span className="dash-cal-num">{cell.date.getDate()}</span>
                {dots.length > 0 && (
                  <span className="dash-cal-dots" aria-hidden="true">
                    {dots.map((col, idx) => (
                      <span key={idx} className="dash-cal-dot" style={{ background: col }} />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* My Tasks Card */}
      <div className="dash-panel dash-mytasks-card">
        <div className="dash-mytasks-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <h2 className="dash-cal-title">My Tasks</h2>
            {selectedDateKey && (
              <button
                type="button"
                className="dash-mytasks-clear"
                onClick={() => setSelectedDateKey('')}
                title="Clear date filter"
              >
                <span>{selectedDateKey.slice(5)}</span>
                <X size={11} />
              </button>
            )}
          </div>
          <Link to="/tasks" className="dash-panel-link">
            <span>View All</span>
            <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>

        {displayedTasks.length > 0 ? (
          <div className="dash-mytasks-list">
            {displayedTasks.map((t) => {
              const st = String(t.status || t.stage || 'todo').toLowerCase();
              const isDone = st === 'done' || st === 'completed';
              const site = siteMap.get(t.siteId);
              const proj = site ? projectMap.get(site.projectId) : null;
              const sub = proj?.name || site?.name || 'Site Task';

              return (
                <Link
                  key={t.id}
                  to={t.siteId ? `/tasks?siteId=${encodeURIComponent(t.siteId)}` : '/tasks'}
                  className="dash-mytasks-row"
                >
                  <span className={`dash-mytasks-check${isDone ? ' is-done' : ''}`} aria-hidden="true">
                    {isDone ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                  </span>
                  <div className="dash-mytasks-copy">
                    <span className={`dash-mytasks-name${isDone ? ' is-done' : ''}`}>{t.name}</span>
                    <span className="dash-mytasks-sub">
                      {sub}
                      {t.deadline ? ` · ${String(t.deadline).slice(5)}` : ''}
                    </span>
                  </div>
                  <span className={`dash-pill ${getPriorityClass(t.priority)}`} style={{ textTransform: 'capitalize' }}>
                    {t.priority || 'medium'}
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="dash-mytasks-empty">
            {selectedDateKey
              ? `No tasks due on ${selectedDateKey}.`
              : 'No tasks scheduled yet.'}
          </div>
        )}
      </div>
    </aside>
  );
};

export default DashboardCalendarTasks;
