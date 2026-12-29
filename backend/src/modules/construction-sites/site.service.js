const siteRepository = require('./site.repository');

const siteService = {
  async listSites({ projectId, engineerId } = {}) {
    return siteRepository.list({ projectId, engineerId });
  },

  async createSite({ id, projectId, name, address, engineerId, status }) {
    return siteRepository.create({
      id: id || undefined,
      projectId,
      name,
      address: address || '',
      engineerId: engineerId || null,
      status: status || 'active'
    });
  },

  async updateSite(id, updates) {
    return siteRepository.update(id, updates);
  },

  async deleteSite(id) {
    return siteRepository.delete(id);
  }
};

module.exports = siteService;
