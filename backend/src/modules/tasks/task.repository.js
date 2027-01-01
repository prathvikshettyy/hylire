const supabase = require('../../config/supabase');
const { getStore, saveStore } = require('../../config/database');
const { isUuid, toUuidOrNull, mapTask } = require('../../utils/supabaseMappers');

const taskRepository = {
  async list(filters = {}) {
    if (supabase) {
      let query = supabase.from('tasks').select('*').order('created_at', { ascending: false });
      if (filters.siteId) {
        if (!isUuid(filters.siteId)) return [];
        query = query.eq('site_id', filters.siteId);
      }
      if (filters.assignedTo && isUuid(filters.assignedTo)) {
        query = query.eq('assigned_to', filters.assignedTo);
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data || []).map(mapTask);
    }

    const store = getStore();
    let res = store.tasks || [];
    if (filters.siteId) res = res.filter((t) => t.siteId === filters.siteId);
    if (filters.assignedTo) res = res.filter((t) => t.assignedTo === filters.assignedTo);
    return res;
  },

  async create(task) {
    if (supabase) {
      if (!isUuid(task.siteId)) {
        throw new Error('Valid site UUID is required to create a task in Supabase.');
      }
      const payload = {
        site_id: task.siteId,
        name: task.name,
        description: task.description || '',
        assigned_to: toUuidOrNull(task.assignedTo),
        status: task.status || 'todo',
        priority: task.priority || 'medium',
        deadline: task.deadline || null
      };
      if (isUuid(task.id)) payload.id = task.id;
      const { data, error } = await supabase.from('tasks').insert([payload]).select().single();
      if (error) throw error;
      return mapTask(data);
    }

    const newTask = {
      ...task,
      id: task.id || `t-${Date.now()}`,
      createdAt: task.createdAt || new Date().toISOString()
    };

    const store = getStore();
    if (!store.tasks) store.tasks = [];
    const existingIdx = store.tasks.findIndex(
      (t) =>
        t.id === newTask.id ||
        (t.siteId === newTask.siteId &&
          String(t.name).trim().toLowerCase() === String(newTask.name).trim().toLowerCase())
    );
    if (existingIdx !== -1) {
      store.tasks[existingIdx] = { ...store.tasks[existingIdx], ...newTask };
      saveStore(store);
      return store.tasks[existingIdx];
    }

    store.tasks.push(newTask);
    saveStore(store);
    return newTask;
  },

  async update(id, updates) {
    if (supabase) {
      if (!isUuid(id)) return null;
      const dbUpdates = { updated_at: new Date().toISOString() };
      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.description !== undefined) dbUpdates.description = updates.description;
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      if (updates.priority !== undefined) dbUpdates.priority = updates.priority;
      if (updates.deadline !== undefined) dbUpdates.deadline = updates.deadline || null;
      if (updates.siteId !== undefined && isUuid(updates.siteId)) dbUpdates.site_id = updates.siteId;
      if (updates.assignedTo !== undefined) dbUpdates.assigned_to = toUuidOrNull(updates.assignedTo);
      const { data, error } = await supabase.from('tasks').update(dbUpdates).eq('id', id).select().maybeSingle();
      if (error) throw error;
      return mapTask(data);
    }
    const store = getStore();
    const idx = store.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    store.tasks[idx] = { ...store.tasks[idx], ...updates, updatedAt: new Date().toISOString() };
    saveStore(store);
    return store.tasks[idx];
  },

  async delete(id) {
    if (supabase) {
      if (!isUuid(id)) return false;
      const { error } = await supabase.from('tasks').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    const store = getStore();
    const idx = store.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return false;
    store.tasks.splice(idx, 1);
    saveStore(store);
    return true;
  }
};

module.exports = taskRepository;
