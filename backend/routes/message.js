import express from 'express';
import { messageController } from '../controllers/MessageController.js';
import { userMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Send a message
router.post('/send', userMiddleware, messageController.sendMessage);

// ✅ Get chat messages
router.get('/:chatId', userMiddleware, messageController.getMessages);

// Mark messages as read
router.post('/read', userMiddleware, messageController.markAsRead);

// Delete a message
router.delete('/:messageId', userMiddleware, messageController.deleteMessage);

export default router;
