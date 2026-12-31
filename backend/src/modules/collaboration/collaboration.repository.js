const { getStore, saveStore } = require('../../config/database');

const collaborationRepository = {
  async list(filters = {}) {
    const store = getStore();
    let res = Array.isArray(store.projectUpdates) ? store.projectUpdates : [];
    if (filters.projectId) {
      res = res.filter((u) => u.projectId === filters.projectId);
    }
    return res.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async create(update) {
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
