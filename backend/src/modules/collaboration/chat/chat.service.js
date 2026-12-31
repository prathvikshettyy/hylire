const chatRepository = require('./chat.repository');
const authRepository = require('../../authentication/auth.repository');

const chatService = {
  async listByProject(projectId) {
    return chatRepository.listByProject(projectId);
  },

  async sendMessage({ id, projectId, senderId, senderName, role, messageText, fileUrl, createdAt }) {
    let finalSenderName = senderName;
    let finalRole = role;
    if (!finalSenderName || !finalRole) {
      const user = await authRepository.findById(senderId);
      if (!finalSenderName) finalSenderName = user ? user.fullName : 'Anonymous';
      if (!finalRole) finalRole = user ? user.role : 'member';
    }

    return chatRepository.create({
      id: id || undefined,
      projectId,
      senderId,
      senderName: finalSenderName,
      role: finalRole,
      messageText,
      fileUrl: fileUrl || null,
      createdAt: createdAt || undefined
    });
  }
};

module.exports = chatService;
