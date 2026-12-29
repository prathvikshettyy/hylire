const taskRepository = require('./task.repository');

const taskService = {
  async listTasks({ siteId, assignedTo } = {}) {
    return taskRepository.list({ siteId, assignedTo });
  },

  async createTask({ id, siteId, name, description, assignedTo, priority, deadline, status, stage }) {
    return taskRepository.create({
      id: id || undefined,
      siteId,
      name,
      description: description || '',
      assignedTo: assignedTo || null,
      status: status || stage || 'todo',
      priority: priority || 'medium',
      deadline: deadline || null
    });
  },

  async updateTask(id, updates) {
    return taskRepository.update(id, updates);
  },

  async deleteTask(id) {
    return taskRepository.delete(id);
  }
};

module.exports = taskService;
