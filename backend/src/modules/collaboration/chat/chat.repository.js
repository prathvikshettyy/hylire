const supabase = require('../../../config/supabase');
const { getStore, saveStore } = require('../../../config/database');
const { isUuid, mapChat } = require('../../../utils/supabaseMappers');

const chatRepository = {
  async listByProject(projectId) {
    if (supabase) {
      if (!isUuid(projectId)) return [];
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data || []).map(mapChat);
    }
    const store = getStore();
    return (store.chatMessages || []).filter((msg) => msg.projectId === projectId);
  },

  async create(message) {
    const cleanText = String(message.messageText || '').trim();
    const nowIso = message.createdAt || new Date().toISOString();

    if (supabase) {
      if (!isUuid(message.projectId) || !isUuid(message.senderId)) {
        throw new Error('Valid projectId and senderId UUIDs are required for chat messages.');
      }
      const { data, error } = await supabase
        .from('chat_messages')
        .insert([
          {
            project_id: message.projectId,
            sender_id: message.senderId,
            sender_name: message.senderName || null,
            role: message.role || null,
            message_text: cleanText,
            file_url: message.fileUrl || null
          }
        ])
        .select()
        .single();
      if (error) throw error;
      return mapChat(data);
    }

    const newMsg = {
      ...message,
      id: message.id || `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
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

    store.chatMessages.push(newMsg);
    saveStore(store);
    return newMsg;
  }
};

module.exports = chatRepository;
