import { useEffect, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

// Subscribes to Supabase Realtime postgres_changes for one or more public tables
// and invokes onChange (debounced) so other open devices update immediately.
export const useSupabaseRealtime = (tables, onChange, channelName = 'workspace-sync') => {
  const onChangeRef = useRef(onChange);
  const timerRef = useRef(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const tableKey = Array.isArray(tables) ? tables.join(',') : '';

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !tableKey) return undefined;

    const tableList = tableKey.split(',').filter(Boolean);
    const channel = supabase.channel(`${channelName}-${tableList.join('-')}`);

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

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      supabase.removeChannel(channel);
    };
  }, [tableKey, channelName]);
};
