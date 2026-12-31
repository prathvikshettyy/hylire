const taskRepository = require('./task.repository');

const taskService = {
  async listTasks({ siteId, assignedTo } = {}) {
    return taskRepository.list({ siteId, assignedTo });
  },

  async createTask({ id, siteId, name, description, assignedTo, priority, deadline, status, stage }) {
    const normalizedStatus = status || stage || 'todo';
    return taskRepository.create({
      id: id || undefined,
      siteId,
      name,
      description: description || '',
      assignedTo: assignedTo || null,
      status: normalizedStatus,
      stage: normalizedStatus,
      priority: priority || 'medium',
      deadline: deadline || null
    });
  },

  async updateTask(id, updates) {
    const normalized = { ...updates };
    if (normalized.status !== undefined || normalized.stage !== undefined) {
      const next = normalized.status ?? normalized.stage;
      normalized.status = next;
      normalized.stage = next;
    }
    return taskRepository.update(id, normalized);
  },

  async deleteTask(id) {
    return taskRepository.delete(id);
  }
};

module.exports = taskService;
