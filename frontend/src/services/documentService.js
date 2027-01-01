import { apiRequest } from './api';
import {
  localDocuments,
  replaceScopedCollection,
  upsertCollectionItem
} from '../utils/localStore';

export const getLocalDocuments = (projectId) =>
  projectId ? localDocuments.listByProject(projectId) : [];

export const syncDocumentsByProject = async (projectId, token) => {
  if (!projectId) return [];
  try {
    const data = await apiRequest(`/documents/project/${projectId}`, { token });
    if (Array.isArray(data)) {
      return replaceScopedCollection('documents', 'projectId', projectId, data);
    }
  } catch {
    // Offline fallback
  }
  return localDocuments.listByProject(projectId);
};

export const uploadDocument = async (payload, token) => {
  try {
    const created = await apiRequest('/documents/upload', {
      method: 'POST',
      token,
      body: payload
    });
    if (created && created.id) {
      upsertCollectionItem('documents', created);
      return await syncDocumentsByProject(payload.projectId, token);
    }
  } catch {
    // Offline fallback
    localDocuments.create(payload);
  }
  return localDocuments.listByProject(payload.projectId);
};

export const deleteDocument = async (docId, projectId, token) => {
  try {
    await apiRequest(`/documents/${docId}`, {
      method: 'DELETE',
      token
    });
    localDocuments.delete(docId);
    return await syncDocumentsByProject(projectId, token);
  } catch {
    // Offline fallback
    localDocuments.delete(docId);
  }
  return localDocuments.listByProject(projectId);
};
