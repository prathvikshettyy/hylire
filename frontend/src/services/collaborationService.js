import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { isUuid, mapChat, mapUpdate, toUuidOrNull } from '../lib/supabaseMappers';
import { apiRequest } from './api';
import {
  localChat,
  localUpdates,
  replaceCollection,
  replaceScopedCollection,
  upsertCollectionItem
} from '../utils/localStore';

export const getLocalChatMessages = (projectId) =>
  projectId ? localChat.listByProject(projectId) : [];

export const syncChatMessages = async (projectId, token) => {
  if (!projectId) return [];
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(projectId)) return [];
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true });
    if (error) {
      console.warn('Supabase chat sync failed:', error.message);
      return localChat.listByProject(projectId);
    }
    return replaceScopedCollection(
      'chatMessages',
      'projectId',
      projectId,
      (data || []).map(mapChat)
    );
  }

  try {
    const data = await apiRequest(`/chat/project/${projectId}`, { token });
    if (Array.isArray(data)) {
      return replaceScopedCollection('chatMessages', 'projectId', projectId, data);
    }
  } catch {
    // Offline fallback
  }
  return localChat.listByProject(projectId);
};

export const sendChatMessage = async (payload, token) => {
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(payload?.projectId)) throw new Error('Please select a valid project channel.');
    const {
      data: { user: authUser }
    } = await supabase.auth.getUser();
    if (!authUser) throw new Error('Please sign in again to send messages.');

    const { data: created, error } = await supabase
      .from('chat_messages')
      .insert([
        {
          project_id: payload.projectId,
          sender_id: authUser.id,
          sender_name: payload.senderName || authUser.user_metadata?.full_name || authUser.email,
          role: String(authUser.app_metadata?.role || payload.role || 'worker').toLowerCase(),
          message_text: String(payload.messageText || '').trim(),
          file_url: payload.fileUrl || null
        }
      ])
      .select()
      .single();

    if (error) throw new Error(error.message);
    upsertCollectionItem('chatMessages', mapChat(created));
    return await syncChatMessages(payload.projectId, token);
  }

  try {
    const created = await apiRequest('/chat/send', {
      method: 'POST',
      token,
      body: payload
    });
    if (created && created.id) {
      upsertCollectionItem('chatMessages', created);
      return await syncChatMessages(payload.projectId, token);
    }
  } catch (err) {
    throw err;
  }
  return localChat.listByProject(payload.projectId);
};

export const getLocalUpdates = () => localUpdates.list();

export const syncProjectUpdates = async (token) => {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('project_updates')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      console.warn('Supabase updates sync failed:', error.message);
      return localUpdates.list();
    }
    return replaceCollection('projectUpdates', (data || []).map(mapUpdate));
  }

  try {
    const data = await apiRequest('/updates', { token });
    if (Array.isArray(data)) {
      return replaceCollection('projectUpdates', data);
    }
  } catch {
    // Offline fallback
  }
  return localUpdates.list();
};

export const createProjectUpdate = async (payload, token) => {
  if (isSupabaseConfigured && supabase) {
    const { data: created, error } = await supabase
      .from('project_updates')
      .insert([
        {
          project_id: toUuidOrNull(payload?.projectId),
          project_name: payload?.projectName || 'General',
          sender_name: payload?.senderName || 'Team Member',
          role: payload?.role || 'builder',
          message: String(payload?.message || payload?.messageText || '').trim(),
          category: payload?.category || 'Site Milestone',
          accent_color: payload?.accentColor || 'var(--accent-color)'
        }
      ])
      .select()
      .single();

    if (error) throw new Error(error.message);
    upsertCollectionItem('projectUpdates', mapUpdate(created));
    return await syncProjectUpdates(token);
  }

  try {
    const created = await apiRequest('/updates', {
      method: 'POST',
      token,
      body: payload
    });
    if (created && created.id) {
      upsertCollectionItem('projectUpdates', created);
      return await syncProjectUpdates(token);
    }
  } catch (err) {
    throw err;
  }
  return localUpdates.list();
};

export const deleteProjectUpdate = async (updateId, token) => {
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(updateId)) return localUpdates.list();
    const { error } = await supabase.from('project_updates').delete().eq('id', updateId);
    if (error) throw new Error(error.message);
    localUpdates.delete(updateId);
    return await syncProjectUpdates(token);
  }

  try {
    await apiRequest(`/updates/${updateId}`, {
      method: 'DELETE',
      token
    });
    localUpdates.delete(updateId);
    return await syncProjectUpdates(token);
  } catch (err) {
    throw err;
  }
};
