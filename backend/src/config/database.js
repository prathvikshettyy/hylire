const fs = require('fs');
const path = require('path');
const { DB_FILE_PATH } = require('./environment');

const defaultStore = {
  users: [
    { id: 'u-1', email: 'admin@hylire.com', password: 'password123', fullName: 'John Builder', role: 'builder', createdAt: new Date().toISOString() },
    { id: 'u-2', email: 'engineer@hylire.com', password: 'password123', fullName: 'Sarah Engineer', role: 'engineer', createdAt: new Date().toISOString() },
    { id: 'u-3', email: 'client@hylire.com', password: 'password123', fullName: 'Robert Client', role: 'client', createdAt: new Date().toISOString() },
    { id: 'u-4', email: 'contractor@hylire.com', password: 'password123', fullName: 'Mark Contractor', role: 'contractor', createdAt: new Date().toISOString() },
    { id: 'u-5', email: 'worker@hylire.com', password: 'password123', fullName: 'David Worker', role: 'worker', createdAt: new Date().toISOString() }
  ],
  projects: [],
  sites: [],
  tasks: [],
  materials: [],
  brickEstimations: [],
  costEstimations: [],
  aiEstimations: [],
  expenses: [],
  documents: [],
  chatMessages: [],
  projectUpdates: []
};

function saveStore(store) {
  try {
    const dir = path.dirname(DB_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist database changes to disk:', err.message);
  }
}

function loadStore() {
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const raw = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      const data = JSON.parse(raw);
      return {
        users: Array.isArray(data.users) && data.users.length > 0 ? data.users : defaultStore.users,
        projects: Array.isArray(data.projects) ? data.projects : [],
        sites: Array.isArray(data.sites) ? data.sites : [],
        tasks: Array.isArray(data.tasks) ? data.tasks : [],
        materials: Array.isArray(data.materials) ? data.materials : [],
        brickEstimations: Array.isArray(data.brickEstimations) ? data.brickEstimations : [],
        costEstimations: Array.isArray(data.costEstimations) ? data.costEstimations : [],
        aiEstimations: Array.isArray(data.aiEstimations) ? data.aiEstimations : [],
        expenses: Array.isArray(data.expenses) ? data.expenses : [],
        documents: Array.isArray(data.documents) ? data.documents : [],
        chatMessages: Array.isArray(data.chatMessages) ? data.chatMessages : [],
        projectUpdates: Array.isArray(data.projectUpdates) && data.projectUpdates.length > 0
          ? data.projectUpdates
          : defaultStore.projectUpdates
      };
    }
  } catch (err) {
    console.error('Error reading database file, using fallback in-memory store:', err.message);
    return defaultStore;
  }

  if (!fs.existsSync(DB_FILE_PATH)) {
    saveStore(defaultStore);
  }
  return defaultStore;
}

function getStore() {
  return loadStore();
}

module.exports = {
  DB_FILE_PATH,
  defaultStore,
  loadStore,
  saveStore,
  getStore
};
