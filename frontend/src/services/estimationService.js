import { apiRequest } from './api';
import { localEstimations } from '../utils/localStore';

export const getLocalEstimations = (projectId, siteId) =>
  projectId
    ? localEstimations.listByProject(projectId, siteId)
    : { bricks: [], materials: [], costs: [], aiEstimations: [] };

export const syncProjectEstimations = async (projectId, siteId, token) => {
  if (!projectId) return getLocalEstimations(null);
  try {
    const query = siteId ? `?siteId=${encodeURIComponent(siteId)}` : '';
    const data = await apiRequest(`/estimation/project/${projectId}${query}`, { token });
    if (data) {
      localEstimations.syncFromApi(data, projectId, siteId);
    }
  } catch {
    // Offline fallback
  }
  return localEstimations.listByProject(projectId, siteId);
};

export const runAiEstimationApi = async (payload, token) => {
  return apiRequest('/estimation/ai-estimate', {
    method: 'POST',
    token,
    body: { ...payload, save: false }
  });
};

export const saveAiEstimate = async ({ projectId, siteId, estimateResult, inputPayload, token }) => {
  try {
    const serverRes = await apiRequest('/estimation/ai-estimate', {
      method: 'POST',
      token,
      body: { save: true, projectId, siteId: siteId || null, ...inputPayload }
    });
    if (projectId) {
      const synced = await syncProjectEstimations(projectId, siteId, token);
      if (synced?.aiEstimations?.length > 0) {
        return synced.aiEstimations[0];
      }
    }
    return serverRes || estimateResult;
  } catch {
    // Offline fallback
    return localEstimations.saveAiEstimate({
      projectId,
      siteId: siteId || null,
      ...estimateResult
    });
  }
};

export const saveBrickEstimate = async ({ projectId, siteId, brickResult, rawInputs, token }) => {
  try {
    const serverRes = await apiRequest('/estimation/bricks', {
      method: 'POST',
      token,
      body: { projectId, siteId: siteId || null, ...rawInputs }
    });
    if (projectId) {
      await syncProjectEstimations(projectId, siteId, token);
    }
    return serverRes || brickResult;
  } catch {
    // Offline fallback
    return localEstimations.saveBrick({ projectId, siteId: siteId || null, ...brickResult });
  }
};

export const saveConcreteEstimate = async ({ projectId, siteId, matResult, rawInputs, token }) => {
  try {
    const serverRes = await apiRequest('/estimation/materials', {
      method: 'POST',
      token,
      body: { projectId, siteId: siteId || null, ...rawInputs }
    });
    if (projectId) {
      await syncProjectEstimations(projectId, siteId, token);
    }
    return serverRes || matResult;
  } catch {
    // Offline fallback
    return localEstimations.saveMaterial({ projectId, siteId: siteId || null, ...matResult });
  }
};

export const saveMaterialPackageEstimate = async ({ projectId, siteId, materialItem }) => {
  return localEstimations.saveMaterial({
    projectId,
    siteId: siteId || null,
    ...materialItem
  });
};

export const saveBOQEstimate = async ({ projectId, siteId, costResult, rawInputs, token }) => {
  try {
    const serverRes = await apiRequest('/estimation/cost', {
      method: 'POST',
      token,
      body: { projectId, siteId: siteId || null, ...rawInputs }
    });
    if (projectId) {
      await syncProjectEstimations(projectId, siteId, token);
    }
    return serverRes || costResult;
  } catch {
    // Offline fallback
    return localEstimations.saveCost({
      projectId,
      siteId: siteId || null,
      totalEstimatedCost: costResult.totalEstimatedBudget,
      ...costResult
    });
  }
};

export const deleteEstimationRecord = async (type, id, token, projectId, siteId) => {
  try {
    await apiRequest(`/estimation/${type}/${id}`, {
      method: 'DELETE',
      token
    });
    localEstimations.delete(type, id);
    if (projectId) {
      await syncProjectEstimations(projectId, siteId, token);
    }
  } catch {
    // Offline fallback
    localEstimations.delete(type, id);
  }
};
