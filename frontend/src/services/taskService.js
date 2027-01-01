import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { isUuid, mapTask, toUuidOrNull } from '../lib/supabaseMappers';
import { apiRequest } from './api';
import {
  localTasks,
  replaceScopedCollection,
  upsertCollectionItem
} from '../utils/localStore';

export const getLocalTasks = (siteId) => localTasks.list(siteId);

export const syncTasksBySite = async (siteId, token) => {
  if (!siteId) return [];
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(siteId)) return [];
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('site_id', siteId)
      .order('created_at', { ascending: false });
    if (error) {
      console.warn('Supabase tasks sync failed:', error.message);
      return localTasks.list(siteId);
    }
    return replaceScopedCollection('tasks', 'siteId', siteId, (data || []).map(mapTask));
  }

  try {
    const data = await apiRequest(`/tasks?siteId=${encodeURIComponent(siteId)}`, { token });
    if (Array.isArray(data)) {
      return replaceScopedCollection('tasks', 'siteId', siteId, data);
    }
  } catch {
    // Offline fallback
  }
  return localTasks.list(siteId);
};

export const createTask = async (payload, token) => {
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(payload?.siteId)) throw new Error('Please select a valid construction site.');
    const st = payload.status || payload.stage || 'todo';
    const { data: created, error } = await supabase
      .from('tasks')
      .insert([
        {
          site_id: payload.siteId,
          name: String(payload.name || '').trim(),
          description: payload.description || '',
          assigned_to: toUuidOrNull(payload.assignedTo),
          status: st,
          priority: payload.priority || 'medium',
          deadline: payload.deadline || null
        }
      ])
      .select()
      .single();

    if (error) throw new Error(error.message);
    upsertCollectionItem('tasks', mapTask(created));
    return await syncTasksBySite(payload.siteId, token);
  }

  try {
    const created = await apiRequest('/tasks', {
      method: 'POST',
      token,
      body: payload
    });
    if (created && created.id) {
      upsertCollectionItem('tasks', created);
      return await syncTasksBySite(payload.siteId, token);
    }
  } catch (err) {
    throw err;
  }
  return localTasks.list(payload.siteId);
};

export const updateTaskStage = async (taskId, nextStatus, token) => {
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(taskId)) throw new Error('Invalid task ID.');
    const { data: updated, error } = await supabase
      .from('tasks')
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', taskId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    upsertCollectionItem('tasks', mapTask(updated));
    return nextStatus;
  }

  try {
    const updated = await apiRequest(`/tasks/${taskId}`, {
      method: 'PUT',
      token,
      body: { status: nextStatus, stage: nextStatus }
    });
    if (updated && updated.id) {
      upsertCollectionItem('tasks', updated);
      return nextStatus;
    }
  } catch (err) {
    throw err;
  }
  return nextStatus;
};
