import Message from '../models/message.js';
import Chat from '../models/chat.js';
import { encrypt, decrypt } from '../utils/encriptions.js';

class MessageService {
  // ✅ Create and store a new message
  async createMessage({ senderId, chatId, content, messageType, attachments = [] }) {
    try {
      // Debug log
      console.log('📨 Attempting to create message in chat:', chatId);

      const chat = await Chat.findById(chatId);

      if (!chat) {
        console.error(`❌ Chat not found with ID: ${chatId}`);
        throw new Error('Chat not found');
      }

      if (!Array.isArray(chat.participants)) {
        console.error(`❌ Invalid chat participants array in chat ID: ${chatId}`, chat);
        throw new Error('Chat participants field invalid');
      }

      // Check if sender is part of the chat
      const isParticipant = chat.participants.some(
        id => id.toString() === senderId.toString()
      );

      if (!isParticipant) {
        console.error(`🚫 Sender ${senderId} is not a participant in chat ${chatId}`);
        throw new Error('Unauthorized to send message to this chat');
      }

      const encryptedContent = encrypt(content);

      const message = new Message({
        sender: senderId,
        roomId: chatId,
        content: encryptedContent,
        messageType,
        attachments,
        timestamp: new Date(),
        status: 'sent',
        deliveryStatus: { sentAt: new Date() }
      });

      await message.save();

      await Chat.findByIdAndUpdate(chatId, {
        lastMessage: message._id,
        lastActivity: new Date()
      });

      await message.populate('sender', 'username avatar');

      const msgObject = message.toObject();
      msgObject.content = decrypt(message.content);

      return msgObject;
    } catch (error) {
      console.error(`❌ Failed to create message: ${error.message}`);
      throw new Error(`Failed to create message: ${error.message}`);
    }
  }

  // ✅ Fetch paginated chat history
  async getChatHistory(chatId, userId, { page = 1, limit = 50 }) {
    try {
      const chat = await Chat.findById(chatId);
      if (!chat) {
        throw new Error('Chat not found');
      }

      const isParticipant = chat.participants.some(
        id => id.toString() === userId.toString()
      );

      if (!isParticipant) {
        throw new Error('Unauthorized access to chat');
      }

      const skip = (page - 1) * limit;

      const messages = await Message.find({ roomId: chatId })
        .populate('sender', 'username avatar')
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit);

      const decryptedMessages = messages.map(msg => {
        const obj = msg.toObject();
        obj.content = decrypt(obj.content);
        return obj;
      });

      return {
        messages: decryptedMessages.reverse(),
        pagination: {
          page,
          limit,
          hasMore: messages.length === limit
        }
      };
    } catch (error) {
      throw new Error(`Failed to get chat history: ${error.message}`);
    }
  }

  // ✅ Mark messages as read
  async markMessagesAsRead(messageIds, userId) {
    try {
      await Message.updateMany(
        {
          _id: { $in: messageIds },
          sender: { $ne: userId }
        },
        {
          $addToSet: { readBy: userId },
          $set: { 'deliveryStatus.readAt': new Date() }
        }
      );

      return true;
    } catch (error) {
      throw new Error(`Failed to mark messages as read: ${error.message}`);
    }
  }

  // ✅ Delete a message by sender
  async deleteMessage(messageId, userId) {
    try {
      const message = await Message.findById(messageId);

      if (!message) {
        throw new Error('Message not found');
      }

      if (message.sender.toString() !== userId.toString()) {
        throw new Error('Unauthorized to delete this message');
      }

      message.isDeleted = true;
      message.deletedAt = new Date();
      await message.save();

      return true;
    } catch (error) {
      throw new Error(`Failed to delete message: ${error.message}`);
    }
  }

  // ✅ Count of unread messages for a user
  async getUnreadCount(userId) {
    try {
      const count = await Message.countDocuments({
        readBy: { $ne: userId },
        sender: { $ne: userId },
        isDeleted: false
      });

      return count;
    } catch (error) {
      throw new Error(`Failed to get unread count: ${error.message}`);
    }
  }
}

export default new MessageService();
