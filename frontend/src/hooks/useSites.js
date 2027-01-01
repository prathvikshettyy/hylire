import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { useSupabaseRealtime } from './useSupabaseRealtime';
import { listUsers } from '../services/authService';
import { getLocalProjects, syncProjects } from '../services/projectService';
import { getLocalSites, syncSites, createSite, updateSiteStatus } from '../services/siteService';
import { getLocalStore } from '../utils/localStore';

export const useSites = () => {
  const { token } = useAuth();
  const [sites, setSites] = useState(() => getLocalSites());
  const [projects, setProjects] = useState(() => getLocalProjects());
  const [engineers, setEngineers] = useState(() =>
    getLocalStore().users.filter((u) => u.role === 'engineer' || u.role === 'contractor')
  );
  const [loading, setLoading] = useState(false);

  const refreshSites = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setSites(getLocalSites());
      setProjects(getLocalProjects());
      setLoading(true);
    }
    try {
      const [syncedProjects, syncedSites, allUsers] = await Promise.all([
        syncProjects(token),
        syncSites(token),
        listUsers(token)
      ]);
      setProjects(syncedProjects);
      setSites(syncedSites);
      setEngineers(allUsers.filter((u) => u.role === 'engineer' || u.role === 'contractor'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refreshSites();
  }, [refreshSites]);

  useSupabaseRealtime(
    ['projects', 'sites'],
    () => refreshSites({ silent: true }),
    'sites-hook'
  );

  const addSite = async (payload) => {
    const updated = await createSite(payload, token);
    setSites(updated);
    return updated;
  };

  const changeSiteStatus = async (siteId, status) => {
    const updated = await updateSiteStatus(siteId, status, token);
    setSites(updated);
    return updated;
  };

  return {
    sites,
    projects,
    engineers,
    loading,
    refreshSites,
    addSite,
    changeSiteStatus
  };
};
