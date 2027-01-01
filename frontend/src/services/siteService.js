import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { isUuid, mapSite, toUuidOrNull } from '../lib/supabaseMappers';
import { apiRequest } from './api';
import {
  localSites,
  replaceCollection,
  replaceScopedCollection,
  upsertCollectionItem
} from '../utils/localStore';

export const getLocalSites = (projectId) => localSites.list(projectId);

export const syncSites = async (token, projectId) => {
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('sites').select('*').order('created_at', { ascending: false });
    if (projectId) {
      if (!isUuid(projectId)) return [];
      query = query.eq('project_id', projectId);
    }
    const { data, error } = await query;
    if (error) {
      console.warn('Supabase sites sync failed:', error.message);
      return localSites.list(projectId);
    }
    const mapped = (data || []).map(mapSite);
    return projectId
      ? replaceScopedCollection('sites', 'projectId', projectId, mapped)
      : replaceCollection('sites', mapped);
  }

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
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(payload?.projectId)) throw new Error('Please select a valid project.');
    const { data: created, error } = await supabase
      .from('sites')
      .insert([
        {
          project_id: payload.projectId,
          name: String(payload.name || '').trim(),
          address: payload.address || '',
          engineer_id: toUuidOrNull(payload.engineerId),
          status: payload.status || 'active'
        }
      ])
      .select()
      .single();

    if (error) throw new Error(error.message);
    upsertCollectionItem('sites', mapSite(created));
    return await syncSites(token);
  }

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
  } catch (err) {
    throw err;
  }
  return localSites.list();
};

export const updateSiteStatus = async (siteId, status, token) => {
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(siteId)) throw new Error('Invalid site ID.');
    const { data: updated, error } = await supabase
      .from('sites')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', siteId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    upsertCollectionItem('sites', mapSite(updated));
    return await syncSites(token);
  }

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
  } catch (err) {
    throw err;
  }
  return localSites.list();
};
