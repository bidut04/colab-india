import messageService from '../service/messageService.js';
import Message from '../models/message.js';
import Chat from '../models/chat.js';

export const messageController = {
  // ✅ POST /message/send
  async sendMessage(req, res) {
    try {
      const { chatId, content, messageType, attachments = [] } = req.body;
      const senderId = req.user._id;

      const chat = await Chat.findById(chatId);
      if (!chat) {
        return res.status(404).json({ success: false, message: 'Chat not found' });
      }

      const message = new Message({
        senderId,
        chatId,
        content,
        messageType,
        attachments,
      });

      await message.save();
      await message.populate('senderId', 'name email profilePic');

      res.status(201).json({ success: true, message });
    } catch (err) {
      console.error('❌ Error in sendMessage:', err.message);
      res.status(500).json({ success: false, message: 'Failed to create message' });
    }
  },

  // ✅ GET /message/:chatId
  async getMessages(req, res) {
    try {
      const { chatId } = req.params;

      if (!chatId || chatId === 'undefined') {
        return res.status(400).json({ success: false, message: 'Chat ID is required' });
      }

      const chat = await Chat.findById(chatId);
      if (!chat) {
        return res.status(404).json({ success: false, message: 'Chat not found' });
      }

      const messages = await Message.find({ chatId })
        .sort({ createdAt: 1 })
        .populate('senderId', 'name email profilePic');

      return res.status(200).json({ success: true, data: messages });
    } catch (err) {
      console.error('❌ Error in getMessages:', err.message);
      return res.status(500).json({ success: false, message: 'Failed to get messages' });
    }
  },

  // ✅ POST /message/read
  async markAsRead(req, res) {
    try {
      const success = await messageService.markMessagesAsRead(req.body.messageIds, req.user._id);
      res.json({ success });
    } catch (err) {
      console.error('❌ Error in markAsRead:', err.message);
      res.status(500).json({ success: false, message: err.message });
    }
  },

  // ✅ DELETE /message/:messageId
  async deleteMessage(req, res) {
    try {
      const success = await messageService.deleteMessage(req.params.messageId, req.user._id);
      res.json({ success });
    } catch (err) {
      console.error('❌ Error in deleteMessage:', err.message);
      res.status(500).json({ success: false, message: err.message });
    }
  },
};
