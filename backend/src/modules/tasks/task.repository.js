const supabase = require('../../config/supabase');
const { getStore, saveStore } = require('../../config/database');

const taskRepository = {
  async list(filters = {}) {
    if (supabase) {
      let query = supabase.from('tasks').select('*');
      if (filters.siteId) query = query.eq('site_id', filters.siteId);
      if (filters.assignedTo) query = query.eq('assigned_to', filters.assignedTo);
      const { data, error } = await query;
      if (error) throw error;
      if (data) return data;
    }

    const store = getStore();
    let res = store.tasks;
    if (filters.siteId) res = res.filter((t) => t.siteId === filters.siteId);
    if (filters.assignedTo) res = res.filter((t) => t.assignedTo === filters.assignedTo);
    return res;
  },

  async create(task) {
    const newTask = {
      ...task,
      id: task.id || `t-${Date.now()}`,
      createdAt: task.createdAt || new Date().toISOString()
    };

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('tasks')
          .insert([
            {
              site_id: task.siteId,
              name: task.name,
              description: task.description,
              assigned_to: task.assignedTo,
              status: task.status || 'todo',
              priority: task.priority || 'medium',
              deadline: task.deadline
            }
          ])
          .select()
          .single();
        if (!error && data) newTask.id = data.id;
      } catch (e) {}
    }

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
      const dbUpdates = {};
      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.description !== undefined) dbUpdates.description = updates.description;
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      if (updates.priority !== undefined) dbUpdates.priority = updates.priority;
      if (updates.deadline !== undefined) dbUpdates.deadline = updates.deadline || null;
      if (updates.siteId !== undefined) dbUpdates.site_id = updates.siteId;
      if (updates.assignedTo !== undefined) dbUpdates.assigned_to = updates.assignedTo || null;
      if (Object.keys(dbUpdates).length > 0) {
        const { error } = await supabase.from('tasks').update(dbUpdates).eq('id', id).select().single();
        if (error) throw error;
      }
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
      const { error } = await supabase.from('tasks').delete().eq('id', id);
      if (error) throw error;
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
