const supabase = require('../../config/supabase');
const { getStore, saveStore } = require('../../config/database');

const projectRepository = {
  async list(filters = {}) {
    if (supabase) {
      let query = supabase.from('projects').select('*');
      if (filters.clientId) query = query.eq('client_id', filters.clientId);
      const { data, error } = await query;
      if (error) throw error;
      if (data) return data;
    }

    const store = getStore();
    let res = store.projects || [];
    res = res.filter((p) => p && p.name && p.name !== 'undefined' && String(p.name).trim() !== '');

    const seen = new Map();
    res.forEach((p) => {
      const key = String(p.name).trim().toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, p);
      } else {
        const existing = seen.get(key);
        seen.set(key, {
          ...existing,
          ...p,
          id: existing.id,
          spent: Math.max(Number(existing.spent) || 0, Number(p.spent) || 0),
          budget: Number(p.budget) || Number(existing.budget) || 0
        });
      }
    });

    res = Array.from(seen.values());
    if (filters.clientId) {
      res = res.filter((p) => p.clientId === filters.clientId);
    }
    return res;
  },

  async findById(id) {
    if (supabase) {
      const { data, error } = await supabase.from('projects').select('*').eq('id', id).single();
      if (error) throw error;
      if (data) return data;
    }
    const store = getStore();
    return (store.projects || []).find((p) => p.id === id);
  },

  async create(project) {
    const newProject = {
      ...project,
      id: project.id || `p-${Date.now()}`,
      createdAt: project.createdAt || new Date().toISOString()
    };

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('projects')
          .insert([
            {
              name: project.name,
              description: project.description,
              client_id: project.clientId,
              status: project.status || 'planning',
              start_date: project.startDate,
              end_date: project.endDate,
              budget: project.budget
            }
          ])
          .select()
          .single();
        if (!error && data) newProject.id = data.id;
      } catch (e) {}
    }

    const store = getStore();
    if (!store.projects) store.projects = [];

    const existingIdIdx = store.projects.findIndex((p) => p.id === newProject.id);
    if (existingIdIdx !== -1) {
      store.projects[existingIdIdx] = { ...store.projects[existingIdIdx], ...newProject };
      saveStore(store);
      return store.projects[existingIdIdx];
    }

    const normName = String(newProject.name || '').trim().toLowerCase();
    const existingNameIdx = normName
      ? store.projects.findIndex((p) => String(p.name || '').trim().toLowerCase() === normName)
      : -1;
    if (existingNameIdx !== -1) {
      store.projects[existingNameIdx] = {
        ...store.projects[existingNameIdx],
        ...newProject,
        id: store.projects[existingNameIdx].id,
        spent: Math.max(Number(store.projects[existingNameIdx].spent) || 0, Number(newProject.spent) || 0)
      };
      saveStore(store);
      return store.projects[existingNameIdx];
    }

    store.projects.push(newProject);
    saveStore(store);
    return newProject;
  },

  async update(id, updates) {
    if (supabase) {
      try {
        const dbUpdates = {};
        if (updates.name !== undefined) dbUpdates.name = updates.name;
        if (updates.description !== undefined) dbUpdates.description = updates.description;
        if (updates.status !== undefined) dbUpdates.status = updates.status;
        if (updates.budget !== undefined) dbUpdates.budget = updates.budget;
        if (updates.startDate !== undefined) dbUpdates.start_date = updates.startDate || null;
        if (updates.endDate !== undefined) dbUpdates.end_date = updates.endDate || null;
        if (updates.clientId !== undefined) dbUpdates.client_id = updates.clientId || null;
        if (Object.keys(dbUpdates).length > 0) {
          await supabase.from('projects').update(dbUpdates).eq('id', id);
        }
      } catch (e) {}
    }
    const store = getStore();
    if (!store.projects) store.projects = [];
    const idx = store.projects.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    store.projects[idx] = { ...store.projects[idx], ...updates, updatedAt: new Date().toISOString() };
    saveStore(store);
    return store.projects[idx];
  },

  async delete(id) {
    if (supabase) {
      try {
        await supabase.from('projects').delete().eq('id', id);
      } catch (e) {}
    }
    const store = getStore();
    if (!store.projects) store.projects = [];
    const idx = store.projects.findIndex((p) => p.id === id);
    if (idx === -1) return false;

    store.projects.splice(idx, 1);
    const removedSiteIds = new Set(
      (store.sites || []).filter((s) => s.projectId === id).map((s) => s.id)
    );
    store.sites = (store.sites || []).filter((s) => s.projectId !== id);
    if (removedSiteIds.size > 0) {
      store.tasks = (store.tasks || []).filter((t) => !removedSiteIds.has(t.siteId));
    }
    store.materials = (store.materials || []).filter((m) => m.projectId !== id);
    store.brickEstimations = (store.brickEstimations || []).filter((b) => b.projectId !== id);
    store.costEstimations = (store.costEstimations || []).filter((c) => c.projectId !== id);
    store.aiEstimations = (store.aiEstimations || []).filter((a) => a.projectId !== id);
    store.expenses = (store.expenses || []).filter((e) => e.projectId !== id);
    store.projectUpdates = (store.projectUpdates || []).filter((u) => u.projectId !== id);
    store.documents = (store.documents || []).filter((d) => d.projectId !== id);
    store.chatMessages = (store.chatMessages || []).filter((msg) => msg.projectId !== id);
    saveStore(store);
    return true;
  }
};

module.exports = projectRepository;
