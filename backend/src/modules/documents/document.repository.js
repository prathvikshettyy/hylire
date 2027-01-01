const supabase = require('../../config/supabase');
const { getStore, saveStore } = require('../../config/database');
const { isUuid, toUuidOrNull, mapDocument } = require('../../utils/supabaseMappers');

const documentRepository = {
  async listByProject(projectId) {
    if (supabase) {
      if (!isUuid(projectId)) return [];
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []).map(mapDocument);
    }
    const store = getStore();
    return store.documents.filter((d) => d.projectId === projectId);
  },

  async findById(id) {
    if (supabase) {
      if (!isUuid(id)) return null;
      const { data, error } = await supabase.from('documents').select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      return mapDocument(data);
    }
    const store = getStore();
    return store.documents.find((d) => d.id === id) || null;
  },

  async create(document) {
    if (supabase) {
      if (!isUuid(document.projectId)) {
        throw new Error('Valid project UUID is required to upload a document in Supabase.');
      }
      const { data, error } = await supabase
        .from('documents')
        .insert([
          {
            project_id: document.projectId,
            name: document.name,
            file_url: document.fileUrl,
            file_type: document.fileType,
            file_size: document.fileSize,
            category: document.category || 'General',
            uploaded_by: toUuidOrNull(document.uploadedBy),
            uploaded_by_name: typeof document.uploadedBy === 'string' && !isUuid(document.uploadedBy)
              ? document.uploadedBy
              : null
          }
        ])
        .select()
        .single();
      if (error) throw error;
      return mapDocument(data);
    }

    const newDoc = { id: `d-${Date.now()}`, ...document, createdAt: new Date().toISOString() };
    const store = getStore();
    store.documents.push(newDoc);
    saveStore(store);
    return newDoc;
  },

  async delete(id) {
    if (supabase) {
      if (!isUuid(id)) return false;
      const { error } = await supabase.from('documents').delete().eq('id', id);
      if (error) throw error;
      return true;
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
