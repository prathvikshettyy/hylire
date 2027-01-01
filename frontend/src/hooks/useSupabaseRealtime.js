import { useEffect, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

// Subscribes to Supabase Realtime postgres_changes and also refreshes when the
// tab regains focus/visibility (covers sleeping mobile browsers whose socket paused).
export const useSupabaseRealtime = (tables, onChange, channelName = 'workspace-sync') => {
  const onChangeRef = useRef(onChange);
  const timerRef = useRef(null);
  const instanceIdRef = useRef(Math.random().toString(36).slice(2, 8));

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const tableKey = Array.isArray(tables) ? tables.join(',') : '';

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !tableKey) return undefined;

    const tableList = tableKey.split(',').filter(Boolean);
    const uniqueChannel = `${channelName}-${instanceIdRef.current}-${tableList.join('-')}`;
    const channel = supabase.channel(uniqueChannel);

    const scheduleRefresh = () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        if (typeof onChangeRef.current === 'function') {
          onChangeRef.current();
        }
      }, 150);
    };

    tableList.forEach((table) => {
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        scheduleRefresh
      );
    });

    channel.subscribe();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        scheduleRefresh();
      }
    };

    window.addEventListener('focus', scheduleRefresh);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      window.removeEventListener('focus', scheduleRefresh);
      document.removeEventListener('visibilitychange', handleVisibility);
      supabase.removeChannel(channel);
    };
  }, [tableKey, channelName]);
};
