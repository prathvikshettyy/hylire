const chatRepository = require('./chat.repository');
const authRepository = require('../../authentication/auth.repository');

const chatService = {
  async listByProject(projectId) {
    return chatRepository.listByProject(projectId);
  },

  async sendMessage({ id, projectId, senderId, senderName, messageText, fileUrl, createdAt }) {
    let finalSenderName = senderName;
    if (!finalSenderName) {
      const user = await authRepository.findById(senderId);
      finalSenderName = user ? user.fullName : 'Anonymous';
    }

    return chatRepository.create({
      id: id || undefined,
      projectId,
      senderId,
      senderName: finalSenderName,
      messageText,
      fileUrl: fileUrl || null,
      createdAt: createdAt || undefined
    });
  }
};

module.exports = chatService;
