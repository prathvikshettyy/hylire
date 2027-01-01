const supabase = require('../../config/supabase');
const { getStore, saveStore } = require('../../config/database');
const { isUuid, toUuidOrNull, mapSite } = require('../../utils/supabaseMappers');

const siteRepository = {
  async list(filters = {}) {
    if (supabase) {
      let query = supabase.from('sites').select('*').order('created_at', { ascending: false });
      if (filters.projectId) {
        if (!isUuid(filters.projectId)) return [];
        query = query.eq('project_id', filters.projectId);
      }
      if (filters.engineerId && isUuid(filters.engineerId)) {
        query = query.eq('engineer_id', filters.engineerId);
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data || []).map(mapSite);
    }

    const store = getStore();
    let res = store.sites || [];
    if (filters.projectId) res = res.filter((s) => s.projectId === filters.projectId);
    if (filters.engineerId) res = res.filter((s) => s.engineerId === filters.engineerId);
    return res;
  },

  async create(site) {
    if (supabase) {
      if (!isUuid(site.projectId)) {
        throw new Error('Valid project UUID is required to create a site in Supabase.');
      }
      const payload = {
        project_id: site.projectId,
        name: site.name,
        address: site.address || '',
        engineer_id: toUuidOrNull(site.engineerId),
        status: site.status || 'active'
      };
      if (isUuid(site.id)) payload.id = site.id;
      const { data, error } = await supabase.from('sites').insert([payload]).select().single();
      if (error) throw error;
      return mapSite(data);
    }

    const newSite = {
      ...site,
      id: site.id || `s-${Date.now()}`,
      createdAt: site.createdAt || new Date().toISOString()
    };

    const store = getStore();
    if (!store.sites) store.sites = [];
    const existingIdx = store.sites.findIndex(
      (s) =>
        s.id === newSite.id ||
        (s.projectId === newSite.projectId &&
          String(s.name).trim().toLowerCase() === String(newSite.name).trim().toLowerCase())
    );
    if (existingIdx !== -1) {
      store.sites[existingIdx] = { ...store.sites[existingIdx], ...newSite };
      saveStore(store);
      return store.sites[existingIdx];
    }

    store.sites.push(newSite);
    saveStore(store);
    return newSite;
  },

  async update(id, updates) {
    if (supabase) {
      if (!isUuid(id)) return null;
      const dbUpdates = { updated_at: new Date().toISOString() };
      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.address !== undefined) dbUpdates.address = updates.address;
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      if (updates.projectId !== undefined && isUuid(updates.projectId)) {
        dbUpdates.project_id = updates.projectId;
      }
      if (updates.engineerId !== undefined) dbUpdates.engineer_id = toUuidOrNull(updates.engineerId);
      const { data, error } = await supabase.from('sites').update(dbUpdates).eq('id', id).select().maybeSingle();
      if (error) throw error;
      return mapSite(data);
    }
    const store = getStore();
    const idx = store.sites.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    store.sites[idx] = { ...store.sites[idx], ...updates, updatedAt: new Date().toISOString() };
    saveStore(store);
    return store.sites[idx];
  },

  async delete(id) {
    if (supabase) {
      if (!isUuid(id)) return false;
      const { error } = await supabase.from('sites').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    const store = getStore();
    const idx = (store.sites || []).findIndex((s) => s.id === id);
    if (idx === -1) return false;
    store.sites.splice(idx, 1);
    store.tasks = (store.tasks || []).filter((t) => t.siteId !== id);
    saveStore(store);
    return true;
  }
};

module.exports = siteRepository;
