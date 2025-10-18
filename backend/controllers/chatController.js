import chatService from '../service/chatservice.js'

class ChatController {
  // Create new chat
  async createChat(req, res) {
    try {
      const { participants, chatType = 'private', name } = req.body;
      const creatorId = req.user.id;

      const chat = await chatService.createChat({
        creatorId,
        participants,
        chatType,
        name
      });

      res.status(201).json({
        success: true,
        message: 'Chat created successfully',
        data: chat
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get all chats for a user
  async getUserChats(req, res) {
    try {
      const userId = req.user.id;

      const chats = await chatService.getUserChats(userId);

      res.status(200).json({
        success: true,
        data: chats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Add a participant to a group chat
  async addParticipant(req, res) {
    try {
      const { chatId } = req.params;
      const { userId: newParticipantId } = req.body;
      const adminId = req.user.id;

      await chatService.addParticipant(chatId, newParticipantId, adminId);

      res.status(200).json({
        success: true,
        message: 'Participant added successfully'
      });
    } catch (error) {
      res.status(403).json({
        success: false,
        message: error.message
      });
    }
  }

  // Remove a participant from a group chat
  async removeParticipant(req, res) {
    try {
      const { chatId } = req.params;
      const { userId: participantId } = req.body;
      const adminId = req.user.id;

      await chatService.removeParticipant(chatId, participantId, adminId);

      res.status(200).json({
        success: true,
        message: 'Participant removed successfully'
      });
    } catch (error) {
      res.status(403).json({
        success: false,
        message: error.message
      });
    }
  }
}


export default new ChatController()