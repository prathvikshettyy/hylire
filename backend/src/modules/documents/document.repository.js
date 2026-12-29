const supabase = require('../../config/supabase');
const { getStore, saveStore } = require('../../config/database');

const documentRepository = {
  async listByProject(projectId) {
    if (supabase) {
      const { data, error } = await supabase.from('documents').select('*').eq('project_id', projectId);
      if (error) throw error;
      if (data) return data;
    }
    const store = getStore();
    return store.documents.filter((d) => d.projectId === projectId);
  },

  async findById(id) {
    if (supabase) {
      const { data, error } = await supabase.from('documents').select('*').eq('id', id).single();
      if (error) throw error;
      if (data) return data;
    }
    const store = getStore();
    return store.documents.find((d) => d.id === id);
  },

  async create(document) {
    const newDoc = { id: `d-${Date.now()}`, ...document, createdAt: new Date().toISOString() };
    if (supabase) {
      const { data, error } = await supabase
        .from('documents')
        .insert([
          {
            project_id: document.projectId,
            name: document.name,
            file_url: document.fileUrl,
            file_type: document.fileType,
            file_size: document.fileSize,
            category: document.category,
            uploaded_by: document.uploadedBy
          }
        ])
        .select()
        .single();
      if (error) throw error;
      newDoc.id = data.id;
    }
    const store = getStore();
    store.documents.push(newDoc);
    saveStore(store);
    return newDoc;
  },

  async delete(id) {
    if (supabase) {
      const { error } = await supabase.from('documents').delete().eq('id', id);
      if (error) throw error;
    }
    const store = getStore();
    const idx = store.documents.findIndex((d) => d.id === id);
    if (idx === -1) return false;
    store.documents.splice(idx, 1);
    saveStore(store);
    return true;
  }
};

module.exports = documentRepository;
