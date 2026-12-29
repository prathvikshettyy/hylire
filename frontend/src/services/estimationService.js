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
      localEstimations.syncFromApi(data);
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
    body: payload
  });
};

export const saveAiEstimate = async ({ projectId, siteId, estimateResult, inputPayload, token }) => {
  localEstimations.saveAiEstimate({ projectId, siteId: siteId || null, ...estimateResult });
  try {
    await apiRequest('/estimation/ai-estimate', {
      method: 'POST',
      token,
      body: { projectId, siteId, ...inputPayload }
    });
  } catch {
    // Offline fallback
  }
};

export const saveBrickEstimate = async ({ projectId, siteId, brickResult, rawInputs, token }) => {
  localEstimations.saveBrick({ projectId, siteId: siteId || null, ...brickResult });
  try {
    await apiRequest('/estimation/bricks', {
      method: 'POST',
      token,
      body: { projectId, siteId, ...rawInputs }
    });
  } catch {
    // Offline fallback
  }
};

export const saveConcreteEstimate = async ({ projectId, siteId, matResult, rawInputs, token }) => {
  localEstimations.saveMaterial({ projectId, siteId: siteId || null, ...matResult });
  try {
    await apiRequest('/estimation/materials', {
      method: 'POST',
      token,
      body: { projectId, siteId, ...rawInputs }
    });
  } catch {
    // Offline fallback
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
  localEstimations.saveCost({
    projectId,
    siteId: siteId || null,
    totalEstimatedCost: costResult.totalEstimatedBudget,
    ...costResult
  });
  try {
    await apiRequest('/estimation/cost', {
      method: 'POST',
      token,
      body: { projectId, siteId, ...rawInputs }
    });
  } catch {
    // Offline fallback
  }
};

export const deleteEstimationRecord = async (type, id, token) => {
  localEstimations.delete(type, id);
  try {
    await apiRequest(`/estimation/${type}/${id}`, {
      method: 'DELETE',
      token
    });
  } catch {
    // Offline fallback
  }
};
