import express from 'express';
import  ChatController  from '../controllers/chatController.js'; // adjust path as needed
import {userMiddleware} from '../middleware/auth.js'; // JWT verification middleware

const router = express.Router();

// Create new chat
router.post('/create', userMiddleware, ChatController.createChat);

// Get all chats for logged-in user
router.get('/user', userMiddleware, ChatController.getUserChats);

// Add participant to group chat
router.post('/:chatId/add-participant', userMiddleware, ChatController.addParticipant);

// Remove participant (optional, if you implement it)
router.post('/:chatId/remove-participant', userMiddleware, ChatController.removeParticipant);

export default router;
