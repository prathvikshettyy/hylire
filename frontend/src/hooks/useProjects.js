import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { useSupabaseRealtime } from './useSupabaseRealtime';
import { listUsers } from '../services/authService';
import {
  getLocalProjects,
  syncProjects,
  createProject,
  updateProject,
  deleteProject
} from '../services/projectService';
import { getLocalStore } from '../utils/localStore';

export const useProjects = () => {
  const { token } = useAuth();
  const [projects, setProjects] = useState(() => getLocalProjects());
  const [clients, setClients] = useState(() =>
    getLocalStore().users.filter((u) => u.role === 'client')
  );
  const [loading, setLoading] = useState(false);

  const refreshProjects = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setProjects(getLocalProjects());
      setLoading(true);
    }
    try {
      const [syncedProjects, allUsers] = await Promise.all([
        syncProjects(token),
        listUsers(token)
      ]);
      setProjects(syncedProjects);
      setClients(allUsers.filter((u) => u.role === 'client'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refreshProjects();
  }, [refreshProjects]);

  useSupabaseRealtime(
    ['projects', 'sites'],
    () => refreshProjects({ silent: true }),
    'projects-hook'
  );

  const addProject = async (payload) => {
    const updated = await createProject(payload, token);
    setProjects(updated);
    return updated;
  };

  const editProject = async (projectId, payload) => {
    const updated = await updateProject(projectId, payload, token);
    setProjects(updated);
    return updated;
  };

  const removeProject = async (projectId) => {
    const updated = await deleteProject(projectId, token);
    setProjects(updated);
    return updated;
  };

  return {
    projects,
    setProjects,
    clients,
    loading,
    refreshProjects,
    addProject,
    editProject,
    removeProject
  };
};
