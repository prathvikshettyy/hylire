const taskService = require('./task.service');
const { validateCreateTask } = require('./task.validation');

const taskController = {
  async list(req, res) {
    const { siteId, assignedTo } = req.query;
    try {
      const list = await taskService.listTasks({ siteId, assignedTo });
      res.json(list);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async create(req, res) {
    const validationError = validateCreateTask(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    try {
      const newTask = await taskService.createTask(req.body);
      res.status(201).json(newTask);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async update(req, res) {
    const { id } = req.params;
    try {
      const updated = await taskService.updateTask(id, req.body);
      if (!updated) {
        return res.status(404).json({ error: 'Task not found' });
      }
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async remove(req, res) {
    const { id } = req.params;
    try {
      const success = await taskService.deleteTask(id);
      if (!success) {
        return res.status(404).json({ error: 'Task not found' });
      }
      res.json({ message: 'Task deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = taskController;
