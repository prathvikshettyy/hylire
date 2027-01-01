import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { isUuid, mapExpense, mapProject, toUuidOrNull } from '../lib/supabaseMappers';
import { apiRequest } from './api';
import {
  localProjects,
  replaceCollection,
  replaceScopedCollection,
  upsertCollectionItem
} from '../utils/localStore';

export const getLocalProjects = () => localProjects.list();

export const syncProjects = async (token) => {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      console.warn('Supabase projects sync failed:', error.message);
      return localProjects.list();
    }
    return replaceCollection('projects', (data || []).map(mapProject));
  }

  try {
    const data = await apiRequest('/projects', { token });
    if (Array.isArray(data)) {
      return replaceCollection('projects', data);
    }
  } catch {
    // Offline fallback
  }
  return localProjects.list();
};

export const createProject = async (payload, token) => {
  if (isSupabaseConfigured && supabase) {
    const name = String(payload?.name || '').trim();
    const { data: created, error } = await supabase
      .from('projects')
      .insert([
        {
          name,
          description: payload?.description || '',
          client_id: toUuidOrNull(payload?.clientId),
          status: payload?.status || 'planning',
          start_date: payload?.startDate || null,
          end_date: payload?.endDate || null,
          budget: parseFloat(payload?.budget) || 0,
          spent: parseFloat(payload?.spent) || 0
        }
      ])
      .select()
      .single();

    if (error) throw new Error(error.message);

    // Ensure every new project automatically gets a default Main Site
    const { data: existingSites } = await supabase
      .from('sites')
      .select('id')
      .eq('project_id', created.id);
    if (!existingSites || existingSites.length === 0) {
      await supabase.from('sites').insert([
        {
          project_id: created.id,
          name: `${name} - Main Site`,
          address: 'Primary Project Site',
          status: 'active'
        }
      ]);
    }

    const mapped = mapProject(created);
    upsertCollectionItem('projects', mapped);
    return await syncProjects(token);
  }

  try {
    const created = await apiRequest('/projects', {
      method: 'POST',
      token,
      body: {
        ...payload,
        spent: Number(payload.spent) || 0
      }
    });
    if (created && created.id) {
      upsertCollectionItem('projects', created);
      return await syncProjects(token);
    }
  } catch (err) {
    throw err;
  }
  return localProjects.list();
};

export const updateProject = async (projectId, payload, token) => {
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(projectId)) throw new Error('Invalid project ID.');
    const dbUpdates = { updated_at: new Date().toISOString() };
    if (payload.name !== undefined) dbUpdates.name = payload.name;
    if (payload.description !== undefined) dbUpdates.description = payload.description;
    if (payload.status !== undefined) dbUpdates.status = payload.status;
    if (payload.budget !== undefined) dbUpdates.budget = parseFloat(payload.budget) || 0;
    if (payload.spent !== undefined) dbUpdates.spent = parseFloat(payload.spent) || 0;
    if (payload.startDate !== undefined) dbUpdates.start_date = payload.startDate || null;
    if (payload.endDate !== undefined) dbUpdates.end_date = payload.endDate || null;
    if (payload.clientId !== undefined) dbUpdates.client_id = toUuidOrNull(payload.clientId);

    const { data: updated, error } = await supabase
      .from('projects')
      .update(dbUpdates)
      .eq('id', projectId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    upsertCollectionItem('projects', mapProject(updated));
    return await syncProjects(token);
  }

  try {
    const updated = await apiRequest(`/projects/${projectId}`, {
      method: 'PUT',
      token,
      body: payload
    });
    if (updated && updated.id) {
      upsertCollectionItem('projects', updated);
      return await syncProjects(token);
    }
  } catch (err) {
    throw err;
  }
  return localProjects.list();
};

export const deleteProject = async (projectId, token) => {
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(projectId)) throw new Error('Invalid project ID.');
    const { error } = await supabase.from('projects').delete().eq('id', projectId);
    if (error) throw new Error(error.message);
    localProjects.delete(projectId);
    return await syncProjects(token);
  }

  try {
    await apiRequest(`/projects/${projectId}`, {
      method: 'DELETE',
      token
    });
    localProjects.delete(projectId);
    return await syncProjects(token);
  } catch (err) {
    throw err;
  }
};

export const getProjectSpentDetails = (projectId) => localProjects.getSpentDetails(projectId);

export const syncProjectExpenses = async (projectId, token) => {
  if (!projectId) return [];
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(projectId)) return [];
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });
    if (error) {
      console.warn('Supabase expenses sync failed:', error.message);
      return [];
    }
    return replaceScopedCollection('expenses', 'projectId', projectId, (data || []).map(mapExpense));
  }

  try {
    const data = await apiRequest(`/projects/${projectId}/expenses`, { token });
    if (Array.isArray(data)) {
      return replaceScopedCollection('expenses', 'projectId', projectId, data);
    }
  } catch {
    // Offline fallback
  }
  return [];
};

export const recordProjectExpense = async (projectId, expense, token) => {
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(projectId)) throw new Error('Valid project ID is required.');
    const amount = parseFloat(expense?.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error('Expense amount must be a positive number.');
    }

    const { data: created, error } = await supabase
      .from('expenses')
      .insert([
        {
          project_id: projectId,
          amount,
          category: expense?.category || 'General Expense',
          description: expense?.description || '',
          vendor: expense?.vendor || 'Site Field Voucher',
          date: expense?.date || new Date().toISOString()
        }
      ])
      .select()
      .single();

    if (error) throw new Error(error.message);

    // Recalculate and sync project.spent
    const { data: allExp } = await supabase
      .from('expenses')
      .select('amount')
      .eq('project_id', projectId);
    const totalExpenses = (allExp || []).reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const { data: proj } = await supabase
      .from('projects')
      .select('spent')
      .eq('id', projectId)
      .maybeSingle();
    if (proj) {
      const nextSpent = Math.max(Number(proj.spent) || 0, totalExpenses);
      await supabase
        .from('projects')
        .update({ spent: nextSpent, updated_at: new Date().toISOString() })
        .eq('id', projectId);
    }

    const mapped = mapExpense(created);
    upsertCollectionItem('expenses', mapped);
    await syncProjectExpenses(projectId, token);
    await syncProjects(token);
    return mapped;
  }

  try {
    const created = await apiRequest(`/projects/${projectId}/expenses`, {
      method: 'POST',
      token,
      body: expense
    });
    if (created && created.id) {
      upsertCollectionItem('expenses', created);
      await syncProjectExpenses(projectId, token);
      await syncProjects(token);
      return created;
    }
  } catch (err) {
    throw err;
  }
  return localProjects.recordExpense(projectId, expense);
};
