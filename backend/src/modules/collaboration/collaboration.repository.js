const supabase = require('../../config/supabase');
const { getStore, saveStore } = require('../../config/database');
const { isUuid, toUuidOrNull, mapUpdate } = require('../../utils/supabaseMappers');

const collaborationRepository = {
  async list(filters = {}) {
    if (supabase) {
      let query = supabase.from('project_updates').select('*').order('created_at', { ascending: false });
      if (filters.projectId && isUuid(filters.projectId)) {
        query = query.eq('project_id', filters.projectId);
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data || []).map(mapUpdate);
    }

    const store = getStore();
    let res = Array.isArray(store.projectUpdates) ? store.projectUpdates : [];
    if (filters.projectId) {
      res = res.filter((u) => u.projectId === filters.projectId);
    }
    return res.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async create(update) {
    if (supabase) {
      const { data, error } = await supabase
        .from('project_updates')
        .insert([
          {
            project_id: toUuidOrNull(update.projectId),
            project_name: update.projectName || 'General',
            sender_name: update.senderName || 'Team Member',
            role: update.role || null,
            message: update.message,
            category: update.category || 'Site Milestone',
            accent_color: update.accentColor || null
          }
        ])
        .select()
        .single();
      if (error) throw error;
      return mapUpdate(data);
    }

    const newUpd = {
      ...update,
      id: update.id || `upd-${Date.now()}`,
      createdAt: update.createdAt || new Date().toISOString()
    };
    const store = getStore();
    if (!store.projectUpdates) store.projectUpdates = [];
    store.projectUpdates.unshift(newUpd);
    saveStore(store);
    return newUpd;
  },

  async delete(id) {
    if (supabase) {
      if (!isUuid(id)) return false;
      const { error } = await supabase.from('project_updates').delete().eq('id', id);
      if (error) throw error;
      return true;
    }

    const store = getStore();
    if (!store.projectUpdates) return true;
    const idx = store.projectUpdates.findIndex((u) => u.id === id);
    if (idx === -1) return false;
    store.projectUpdates.splice(idx, 1);
    saveStore(store);
    return true;
  }
};

module.exports = collaborationRepository;
