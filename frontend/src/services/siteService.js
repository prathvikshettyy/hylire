import { apiRequest } from './api';
import {
  localSites,
  replaceCollection,
  replaceScopedCollection,
  upsertCollectionItem
} from '../utils/localStore';

export const getLocalSites = (projectId) => localSites.list(projectId);

export const syncSites = async (token, projectId) => {
  try {
    const query = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
    const data = await apiRequest(`/sites${query}`, { token });
    if (Array.isArray(data)) {
      return projectId
        ? replaceScopedCollection('sites', 'projectId', projectId, data)
        : replaceCollection('sites', data);
    }
  } catch {
    // Offline fallback
  }
  return localSites.list(projectId);
};

export const createSite = async (payload, token) => {
  try {
    const created = await apiRequest('/sites', {
      method: 'POST',
      token,
      body: payload
    });
    if (created && created.id) {
      upsertCollectionItem('sites', created);
      return await syncSites(token);
    }
  } catch {
    // Offline fallback
    localSites.create(payload);
  }
  return localSites.list();
};

export const updateSiteStatus = async (siteId, status, token) => {
  try {
    const updated = await apiRequest(`/sites/${siteId}`, {
      method: 'PUT',
      token,
      body: { status }
    });
    if (updated && updated.id) {
      upsertCollectionItem('sites', updated);
      return await syncSites(token);
    }
  } catch {
    // Offline fallback
    localSites.updateStatus(siteId, status);
  }
  return localSites.list();
};
