const collaborationRepository = require('./collaboration.repository');

const collaborationService = {
  async listUpdates({ projectId } = {}) {
    return collaborationRepository.list(projectId ? { projectId } : {});
  },

  async createUpdate({ message, senderName, role, projectId, projectName, category, accentColor }) {
    return collaborationRepository.create({
      message,
      senderName: senderName || 'User',
      role: role || 'builder',
      projectId: projectId || null,
      projectName: projectName || 'General',
      category: category || 'Site Milestone',
      accentColor: accentColor || 'var(--accent-color)'
    });
  },

  async deleteUpdate(id) {
    return collaborationRepository.delete(id);
  }
};

module.exports = collaborationService;
