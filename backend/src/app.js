const express = require('express');
const cors = require('cors');
const path = require('path');

const { BACKEND_ROOT } = require('./config/environment');
const errorMiddleware = require('./middleware/error.middleware');

const authRoutes = require('./modules/authentication/auth.routes');
const authController = require('./modules/authentication/auth.controller');
const projectRoutes = require('./modules/projects/project.routes');
const siteRoutes = require('./modules/construction-sites/site.routes');
const taskRoutes = require('./modules/tasks/task.routes');
const taskService = require('./modules/tasks/task.service');
const estimationRoutes = require('./modules/estimation/estimation.routes');
const estimationController = require('./modules/estimation/estimation.controller');
const documentRoutes = require('./modules/documents/document.routes');
const documentController = require('./modules/documents/document.controller');
const chatRoutes = require('./modules/collaboration/chat/chat.routes');
const chatController = require('./modules/collaboration/chat/chat.controller');
const collaborationRoutes = require('./modules/collaboration/collaboration.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const dashboardController = require('./modules/dashboard/dashboard.controller');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(
  '/uploads',
  express.static(path.join(BACKEND_ROOT, 'uploads'), {
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Disposition', 'attachment');
    }
  })
);

// Routes Registration
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/sites', siteRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/estimation', estimationRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/updates', collaborationRoutes);
app.use('/api/monitoring', dashboardRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', uptime: process.uptime() });
});

// Alias Routes matching exact spec requirements
app.get('/api/users/profile', authController.profile);

app.get('/api/sites/:siteId/tasks', async (req, res) => {
  try {
    const list = await taskService.listTasks({ siteId: req.params.siteId });
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/projects/:projectId/estimations', estimationController.getByProject);
app.get('/api/projects/:projectId/documents', documentController.listByProject);
app.get('/api/projects/:projectId/chat', chatController.listByProject);

app.post('/api/projects/:projectId/chat', (req, res) => {
  req.body = { ...req.body, projectId: req.params.projectId };
  return chatController.send(req, res);
});

app.get('/api/projects/:projectId/monitoring', dashboardController.getProjectMonitoring);

// Root check
app.get('/', (req, res) => {
  res.json({
    name: 'Hylire Construction Management API',
    version: '1.0.0',
    status: 'online'
  });
});

// Global Error Handler
app.use(errorMiddleware);

module.exports = app;
