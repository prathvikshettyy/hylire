import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from './useAuth';
import { useSupabaseRealtime } from './useSupabaseRealtime';
import { listUsers } from '../services/authService';
import { syncProjects } from '../services/projectService';
import { getLocalSites, syncSites } from '../services/siteService';
import { getLocalTasks, syncTasksBySite, createTask, updateTaskStage } from '../services/taskService';
import { TASK_STATUS_FLOW } from '../utils/constants';
import { getLocalStore } from '../utils/localStore';

export const useTasks = () => {
  const { token } = useAuth();
  const [searchParams] = useSearchParams();
  const urlSiteId = searchParams.get('siteId') || '';

  const [sites, setSites] = useState(() => getLocalSites());
  const [selectedSiteId, setSelectedSiteId] = useState(() => {
    if (urlSiteId) return urlSiteId;
    const s = getLocalSites();
    return s.length > 0 ? s[0].id : '';
  });
  const [tasks, setTasks] = useState(() => {
    if (urlSiteId) return getLocalTasks(urlSiteId);
    const s = getLocalSites();
    return s.length > 0 ? getLocalTasks(s[0].id) : getLocalTasks();
  });

  useEffect(() => {
    if (urlSiteId) {
      setSelectedSiteId(urlSiteId);
    }
  }, [urlSiteId]);
  const [team, setTeam] = useState(() =>
    (getLocalStore().users || []).filter((u) => u.role !== 'client')
  );
  const [loading, setLoading] = useState(false);

  const fetchSiteContext = useCallback(async () => {
    const localS = getLocalSites();
    setSites(localS);
    if (localS.length > 0) {
      setSelectedSiteId((curr) => curr || localS[0].id);
    }

    try {
      const [, sData, allUsers] = await Promise.all([
        syncProjects(token),
        syncSites(token),
        listUsers(token)
      ]);
      if (Array.isArray(sData)) {
        setSites(sData);
        if (sData.length > 0) {
          setSelectedSiteId((curr) =>
            curr && sData.some((s) => s.id === curr) ? curr : sData[0].id
          );
        } else {
          setSelectedSiteId('');
          setTasks([]);
        }
      }
      setTeam(allUsers.filter((u) => u.role !== 'client'));
    } catch {
      // Offline fallback
    }
  }, [token]);

  const fetchTasks = useCallback(
    async (overrideSiteId) => {
      const targetId = overrideSiteId || selectedSiteId;
      if (!targetId) {
        setTasks([]);
        return;
      }
      setTasks(getLocalTasks(targetId));
      setLoading(true);
      try {
        const synced = await syncTasksBySite(targetId, token);
        setTasks(synced);
      } finally {
        setLoading(false);
      }
    },
    [selectedSiteId, token]
  );

  useEffect(() => {
    fetchSiteContext();
  }, [fetchSiteContext]);

  useEffect(() => {
    if (selectedSiteId) {
      fetchTasks(selectedSiteId);
    } else {
      setTasks([]);
    }
  }, [selectedSiteId, fetchTasks]);

  useSupabaseRealtime(
    ['sites', 'tasks'],
    () => {
      fetchSiteContext();
      if (selectedSiteId) fetchTasks(selectedSiteId);
    },
    'tasks-hook'
  );

  const addTask = async (payload) => {
    const updatedTasks = await createTask(payload, token);
    setSelectedSiteId(payload.siteId);
    setTasks(updatedTasks);
    return updatedTasks;
  };

  const advanceTaskStatus = async (taskId, currentStatus) => {
    const normalizedStatus = String(currentStatus || '').toLowerCase();
    const nextStatus = TASK_STATUS_FLOW[normalizedStatus];
    if (!nextStatus) return;

    let previousTasks = null;
    setTasks((prev) => {
      previousTasks = prev;
      return prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus, stage: nextStatus } : t));
    });
    try {
      await updateTaskStage(taskId, nextStatus, token);
    } catch (err) {
      if (previousTasks) setTasks(previousTasks);
      throw err;
    }
  };

  return {
    sites,
    selectedSiteId,
    setSelectedSiteId,
    tasks,
    team,
    loading,
    addTask,
    advanceTaskStatus,
    refreshTasks: fetchTasks
  };
};
