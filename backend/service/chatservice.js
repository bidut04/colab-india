import Chat from '../models/chat.js';

class ChatService {
  // Create new chat
  async createChat({ creatorId, participants, chatType, name }) {
    try {
      if (!Array.isArray(participants) || participants.length === 0) {
        throw new Error('Participants list is required');
      }

      if (chatType === 'private') {
        if (participants.length !== 2) {
          throw new Error('Private chat must have exactly 2 participants');
        }

        const existingChat = await Chat.findOne({
          chatType: 'private',
          participants: { $all: participants, $size: 2 }
        });

        if (existingChat) {
          return existingChat;
        }
      }

      const chat = new Chat({
        name: name || (chatType === 'group' ? 'New Group' : null),
        chatType,
        participants,
        createdBy: creatorId,
        admins: chatType === 'group' ? [creatorId] : [],
        createdAt: new Date(),
        lastActivity: new Date()
      });

      await chat.save();
      await chat.populate('participants', 'username avatar status');

      return chat;
    } catch (error) {
      throw new Error(`Failed to create chat: ${error.message}`);
    }
  }

  // Get chat by ID ✅
  async getChatById(chatId) {
    try {
      const chat = await Chat.findById(chatId).populate('participants', 'username avatar status');
      if (!chat) {
        throw new Error('Chat not found');
      }
      return chat;
    } catch (error) {
      throw new Error(`Failed to get chat by ID: ${error.message}`);
    }
  }

  // Get user's chats
  async getUserChats(userId) {
    try {
      const chats = await Chat.find({
        participants: userId,
        isDeleted: false
      })
        .populate('participants', 'username avatar status')
        .populate({
          path: 'lastMessage',
          populate: { path: 'sender', select: 'username avatar' }
        })
        .sort({ lastActivity: -1 });

      return chats;
    } catch (error) {
      throw new Error(`Failed to get user chats: ${error.message}`);
    }
  }

  // Add participant to group chat
  async addParticipant(chatId, newParticipantId, adminId) {
    try {
      const chat = await Chat.findById(chatId);

      if (!chat) {
        throw new Error('Chat not found');
      }

      if (chat.chatType !== 'group') {
        throw new Error('Can only add participants to group chats');
      }

      if (!chat.admins.some(id => id.toString() === adminId)) {
        throw new Error('Only admins can add participants');
      }

      if (chat.participants.some(id => id.toString() === newParticipantId)) {
        throw new Error('User is already a participant');
      }

      chat.participants.push(newParticipantId);
      chat.lastActivity = new Date();
      await chat.save();

      return true;
    } catch (error) {
      throw new Error(`Failed to add participant: ${error.message}`);
    }
  }

  // Remove participant from group chat
  async removeParticipant(chatId, participantId, adminId) {
    try {
      const chat = await Chat.findById(chatId);

      if (!chat) {
        throw new Error('Chat not found');
      }

      if (chat.chatType !== 'group') {
        throw new Error('Can only remove participants from group chats');
      }

      if (!chat.admins.some(id => id.toString() === adminId)) {
        throw new Error('Only admins can remove participants');
      }

      chat.participants = chat.participants.filter(
        id => id.toString() !== participantId
      );

      chat.admins = chat.admins.filter(
        id => id.toString() !== participantId
      );

      chat.lastActivity = new Date();
      await chat.save();

      return true;
    } catch (error) {
      throw new Error(`Failed to remove participant: ${error.message}`);
    }
  }
}

export default new ChatService();
