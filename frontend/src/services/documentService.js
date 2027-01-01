import { supabase, isSupabaseConfigured, DOCUMENTS_BUCKET } from '../lib/supabase';
import { isUuid, mapDocument } from '../lib/supabaseMappers';
import { apiRequest } from './api';
import {
  localDocuments,
  replaceScopedCollection,
  upsertCollectionItem
} from '../utils/localStore';

const STORAGE_PREFIX = 'storage://';

const dataUrlToBlob = async (dataUrl) => {
  const res = await fetch(dataUrl);
  return await res.blob();
};

const hydrateSignedUrls = async (docs) => {
  if (!supabase || !Array.isArray(docs) || docs.length === 0) return docs;
  const storageDocs = docs.filter((d) => String(d.fileUrl || '').startsWith(STORAGE_PREFIX));
  if (storageDocs.length === 0) return docs;

  const paths = storageDocs.map((d) => d.fileUrl.slice(STORAGE_PREFIX.length));
  const { data: signedList, error } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .createSignedUrls(paths, 3600);

  if (error || !Array.isArray(signedList)) return docs;

  const urlMap = new Map();
  signedList.forEach((entry, idx) => {
    if (entry?.signedUrl) {
      urlMap.set(paths[idx], entry.signedUrl);
    }
  });

  return docs.map((d) => {
    if (!String(d.fileUrl || '').startsWith(STORAGE_PREFIX)) return d;
    const objPath = d.fileUrl.slice(STORAGE_PREFIX.length);
    return {
      ...d,
      storagePath: objPath,
      fileUrl: urlMap.get(objPath) || d.fileUrl
    };
  });
};

export const getLocalDocuments = (projectId) =>
  projectId ? localDocuments.listByProject(projectId) : [];

export const syncDocumentsByProject = async (projectId, token) => {
  if (!projectId) return [];
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(projectId)) return [];
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });
    if (error) {
      console.warn('Supabase documents sync failed:', error.message);
      return localDocuments.listByProject(projectId);
    }
    const mapped = (data || []).map(mapDocument);
    const hydrated = await hydrateSignedUrls(mapped);
    return replaceScopedCollection('documents', 'projectId', projectId, hydrated);
  }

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
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(payload?.projectId)) throw new Error('Please select a valid project.');
    const {
      data: { user: authUser }
    } = await supabase.auth.getUser();
    if (!authUser) throw new Error('Please sign in again to upload documents.');

    const rawName = String(payload?.name || 'Document.pdf').trim();
    let storedFileUrl = payload?.fileUrl || '#';

    // Upload actual binary into private Supabase Storage bucket when a file data URL is provided
    const dataUrl = payload?.fileData || payload?.fileUrl || '';
    if (typeof dataUrl === 'string' && dataUrl.startsWith('data:')) {
      const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_');
      const objectPath = `${payload.projectId}/${Date.now()}_${safeName}`;
      const blob = await dataUrlToBlob(dataUrl);
      const { error: uploadErr } = await supabase.storage
        .from(DOCUMENTS_BUCKET)
        .upload(objectPath, blob, {
          contentType: payload?.fileType || blob.type || 'application/octet-stream',
          upsert: false
        });
      if (uploadErr) throw new Error(uploadErr.message);
      storedFileUrl = `${STORAGE_PREFIX}${objectPath}`;
    }

    const { data: created, error } = await supabase
      .from('documents')
      .insert([
        {
          project_id: payload.projectId,
          name: rawName,
          file_url: storedFileUrl,
          file_type: payload?.fileType || 'application/pdf',
          file_size: payload?.fileSize || '',
          category: payload?.category || 'General',
          uploaded_by: authUser.id,
          uploaded_by_name:
            payload?.uploadedBy || authUser.user_metadata?.full_name || authUser.email
        }
      ])
      .select()
      .single();

    if (error) throw new Error(error.message);
    upsertCollectionItem('documents', mapDocument(created));
    return await syncDocumentsByProject(payload.projectId, token);
  }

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
  } catch (err) {
    throw err;
  }
  return localDocuments.listByProject(payload.projectId);
};

export const deleteDocument = async (docId, projectId, token) => {
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(docId)) return localDocuments.listByProject(projectId);
    const { data: existing } = await supabase
      .from('documents')
      .select('file_url')
      .eq('id', docId)
      .maybeSingle();

    if (existing?.file_url && String(existing.file_url).startsWith(STORAGE_PREFIX)) {
      const objectPath = existing.file_url.slice(STORAGE_PREFIX.length);
      await supabase.storage.from(DOCUMENTS_BUCKET).remove([objectPath]);
    }

    const { error } = await supabase.from('documents').delete().eq('id', docId);
    if (error) throw new Error(error.message);
    localDocuments.delete(docId);
    return await syncDocumentsByProject(projectId, token);
  }

  try {
    await apiRequest(`/documents/${docId}`, {
      method: 'DELETE',
      token
    });
    localDocuments.delete(docId);
    return await syncDocumentsByProject(projectId, token);
  } catch (err) {
    throw err;
  }
};
