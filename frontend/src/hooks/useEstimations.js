import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from './useAuth';
import { getLocalProjects, syncProjects } from '../services/projectService';
import { getLocalSites, syncSites } from '../services/siteService';
import {
  getLocalEstimations,
  syncProjectEstimations,
  runAiEstimationApi,
  saveAiEstimate as saveAiEstimateService,
  deleteEstimationRecord
} from '../services/estimationService';

export const useEstimations = () => {
  const { token } = useAuth();
  const [searchParams] = useSearchParams();
  const urlProjectId = searchParams.get('projectId') || '';

  const [projects, setProjects] = useState(() => getLocalProjects());
  const [projectId, setProjectId] = useState(() => {
    if (urlProjectId) return urlProjectId;
    const list = getLocalProjects();
    return list.length > 0 ? list[0].id : '';
  });
  const [sites, setSites] = useState(() => getLocalSites());
  const [siteId, setSiteId] = useState('');
  const [savedEstimates, setSavedEstimates] = useState(() => {
    if (urlProjectId) return getLocalEstimations(urlProjectId);
    const list = getLocalProjects();
    return list.length > 0 ? getLocalEstimations(list[0].id) : getLocalEstimations(null);
  });

  useEffect(() => {
    if (urlProjectId) {
      setProjectId(urlProjectId);
      setSiteId('');
    }
  }, [urlProjectId]);

  const fetchProjects = useCallback(async () => {
    const localP = getLocalProjects();
    setProjects(localP);
    if (localP.length > 0) {
      setProjectId((curr) => curr || localP[0].id);
    }
    const synced = await syncProjects(token);
    if (Array.isArray(synced)) {
      setProjects(synced);
      if (synced.length > 0) {
        setProjectId((curr) => (curr && synced.some((p) => p.id === curr) ? curr : synced[0].id));
      } else {
        setProjectId('');
        setSites([]);
        setSiteId('');
        setSavedEstimates(getLocalEstimations(null));
      }
    }
  }, [token]);

  const fetchSites = useCallback(
    async (pId) => {
      setSites(getLocalSites(pId));
      const synced = await syncSites(token, pId);
      if (Array.isArray(synced)) {
        setSites(synced);
      }
    },
    [token]
  );

  const fetchSavedEstimates = useCallback(
    async (pId = projectId, sId = siteId) => {
      if (!pId) return;
      setSavedEstimates(getLocalEstimations(pId, sId));
      const synced = await syncProjectEstimations(pId, sId, token);
      setSavedEstimates(synced);
    },
    [projectId, siteId, token]
  );

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    if (projectId) {
      fetchSavedEstimates(projectId, siteId);
      fetchSites(projectId);
    }
  }, [projectId, siteId, fetchSavedEstimates, fetchSites]);

  const runAiEstimation = (payload) => runAiEstimationApi(payload, token);

  const saveAiEstimate = async ({ estimateResult, inputPayload }) => {
    await saveAiEstimateService({
      projectId,
      siteId,
      estimateResult,
      inputPayload,
      token
    });
    await fetchSavedEstimates(projectId, siteId);
  };

  const removeEstimate = async (type, id) => {
    await deleteEstimationRecord(type, id, token, projectId, siteId);
    if (projectId) {
      await fetchSavedEstimates(projectId, siteId);
    }
  };

  return {
    projects,
    projectId,
    setProjectId,
    sites,
    siteId,
    setSiteId,
    savedEstimates,
    runAiEstimation,
    saveAiEstimate,
    removeEstimate,
    refreshEstimates: fetchSavedEstimates
  };
};
