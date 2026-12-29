const supabase = require('../../../config/supabase');
const { getStore, saveStore } = require('../../../config/database');

const chatRepository = {
  async listByProject(projectId) {
    if (supabase) {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      if (data) return data;
    }
    const store = getStore();
    return (store.chatMessages || []).filter((msg) => msg.projectId === projectId);
  },

  async create(message) {
    const cleanText = String(message.messageText || '').trim();
    const nowIso = message.createdAt || new Date().toISOString();
    const newMsg = {
      id: message.id || `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ...message,
      messageText: cleanText,
      createdAt: nowIso
    };
    const store = getStore();
    if (!store.chatMessages) store.chatMessages = [];

    const existing = store.chatMessages.find(
      (m) =>
        m.id === newMsg.id ||
        (m.projectId === newMsg.projectId &&
          m.senderId === newMsg.senderId &&
          String(m.messageText).trim() === cleanText &&
          Math.abs(new Date(m.createdAt).getTime() - new Date(nowIso).getTime()) < 5000)
    );
    if (existing) {
      return existing;
    }

    if (supabase) {
      const { data, error } = await supabase
        .from('chat_messages')
        .insert([
          {
            project_id: message.projectId,
            sender_id: message.senderId,
            message_text: cleanText,
            file_url: message.fileUrl
          }
        ])
        .select()
        .single();
      if (error) throw error;
      newMsg.id = data.id;
    }

    store.chatMessages.push(newMsg);
    saveStore(store);
    return newMsg;
  }
};

module.exports = chatRepository;
