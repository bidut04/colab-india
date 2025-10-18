import express from 'express';
import { authMe } from '../controllers/userController.js';
import { userMiddleware } from '../middleware/auth.js'; // Assuming you have a middleware for authentication

const router=express.Router()

router.get('/me', userMiddleware, authMe);


export default router;