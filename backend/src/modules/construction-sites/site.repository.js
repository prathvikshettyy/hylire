const supabase = require('../../config/supabase');
const { getStore, saveStore } = require('../../config/database');

const siteRepository = {
  async list(filters = {}) {
    if (supabase) {
      let query = supabase.from('sites').select('*');
      if (filters.projectId) query = query.eq('project_id', filters.projectId);
      if (filters.engineerId) query = query.eq('engineer_id', filters.engineerId);
      const { data, error } = await query;
      if (error) throw error;
      if (data) return data;
    }

    const store = getStore();
    let res = store.sites;
    if (filters.projectId) res = res.filter((s) => s.projectId === filters.projectId);
    if (filters.engineerId) res = res.filter((s) => s.engineerId === filters.engineerId);
    return res;
  },

  async create(site) {
    const newSite = {
      ...site,
      id: site.id || `s-${Date.now()}`,
      createdAt: site.createdAt || new Date().toISOString()
    };

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('sites')
          .insert([
            {
              project_id: site.projectId,
              name: site.name,
              address: site.address,
              engineer_id: site.engineerId,
              status: site.status || 'active'
            }
          ])
          .select()
          .single();
        if (!error && data) newSite.id = data.id;
      } catch (e) {}
    }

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
      const dbUpdates = {};
      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.address !== undefined) dbUpdates.address = updates.address;
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      if (updates.projectId !== undefined) dbUpdates.project_id = updates.projectId;
      if (updates.engineerId !== undefined) dbUpdates.engineer_id = updates.engineerId || null;
      if (Object.keys(dbUpdates).length > 0) {
        const { error } = await supabase.from('sites').update(dbUpdates).eq('id', id).select().single();
        if (error) throw error;
      }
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
      const { error } = await supabase.from('sites').delete().eq('id', id);
      if (error) throw error;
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
