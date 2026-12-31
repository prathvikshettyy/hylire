import React, { useState, useRef, useEffect, useCallback } from 'react';
import { RefreshCw, Check } from 'lucide-react';

const SyncButton = ({
  onSync,
  loading = false,
  disabled = false,
  label = 'Sync',
  syncingLabel = 'Syncing…',
  syncedLabel = 'Synced',
  minDurationMs = 650,
  syncedHoldMs = 1600,
  onSyncStateChange,
  onSyncComplete
}) => {
  const [syncState, setSyncState] = useState('idle');
  const timerRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const updateState = useCallback(
    (next) => {
      if (!mountedRef.current) return;
      setSyncState(next);
      if (onSyncStateChange) onSyncStateChange(next);
    },
    [onSyncStateChange]
  );

  const handleClick = async () => {
    if (disabled || loading || syncState === 'syncing' || !onSync) return;

    if (timerRef.current) window.clearTimeout(timerRef.current);
    updateState('syncing');

    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startTime = Date.now();

    try {
      await onSync();
      if (!prefersReduced && minDurationMs > 0) {
        const remaining = Math.max(0, minDurationMs - (Date.now() - startTime));
        if (remaining > 0) {
          await new Promise((resolve) => {
            timerRef.current = window.setTimeout(resolve, remaining);
          });
        }
      }
      if (!mountedRef.current) return;
      if (onSyncComplete) onSyncComplete();
      updateState('synced');
      timerRef.current = window.setTimeout(() => {
        updateState('idle');
      }, syncedHoldMs);
    } catch {
      updateState('idle');
    }
  };

  const isBusy = loading || syncState === 'syncing';
  const isSynced = !isBusy && syncState === 'synced';

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || isBusy}
      aria-busy={isBusy}
      className={`dash-sync-btn${isBusy ? ' is-syncing' : ''}${isSynced ? ' is-synced' : ''}`}
    >
      {isSynced ? (
        <Check size={15} strokeWidth={2.3} className="dash-sync-check" aria-hidden="true" />
      ) : (
        <RefreshCw
          size={15}
          strokeWidth={2}
          className={isBusy ? 'spin-anim' : ''}
          aria-hidden="true"
        />
      )}
      <span>{isBusy ? syncingLabel : isSynced ? syncedLabel : label}</span>
    </button>
  );
};

export default SyncButton;
