const chatService = require('./chat.service');

const chatController = {
  async listByProject(req, res) {
    const { projectId } = req.params;
    try {
      const history = await chatService.listByProject(projectId);
      res.json(history);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async send(req, res) {
    const { id, projectId, senderId, senderName, role, messageText, fileUrl, createdAt } = req.body;

    if (!projectId || !senderId || !messageText) {
      return res
        .status(400)
        .json({ error: 'Project ID, Sender ID, and Message Text are required' });
    }

    try {
      const newMsg = await chatService.sendMessage({
        id,
        projectId,
        senderId,
        senderName,
        role,
        messageText,
        fileUrl,
        createdAt
      });
      res.status(201).json(newMsg);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = chatController;
