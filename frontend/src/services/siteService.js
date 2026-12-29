import { apiRequest } from './api';
import { localSites, syncCollection } from '../utils/localStore';

export const getLocalSites = (projectId) => localSites.list(projectId);

export const syncSites = async (token, projectId) => {
  const local = localSites.list(projectId);
  try {
    const query = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
    const data = await apiRequest(`/sites${query}`, { token });
    if (Array.isArray(data)) {
      return projectId ? data : syncCollection('sites', data);
    }
  } catch {
    // Offline fallback
  }
  return local;
};

export const createSite = async (payload, token) => {
  const newSite = localSites.create(payload);
  try {
    await apiRequest('/sites', {
      method: 'POST',
      token,
      body: { ...payload, id: newSite.id }
    });
  } catch {
    // Offline fallback
  }
  return localSites.list();
};

export const updateSiteStatus = async (siteId, status, token) => {
  localSites.updateStatus(siteId, status);
  try {
    await apiRequest(`/sites/${siteId}`, {
      method: 'PUT',
      token,
      body: { status }
    });
  } catch {
    // Offline fallback
  }
  return localSites.list();
};
