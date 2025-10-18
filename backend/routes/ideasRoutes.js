import express from 'express';
import { createIdea, getAllIdeas } from '../controllers/ideasController.js';
import upload from '../middleware/upload.js';
import { userMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Create a new idea (text, image, or video)
router.post(
  '/post',
  userMiddleware,
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'video', maxCount: 1 },
  ]),
  createIdea
);

// Get all ideas with optional filters (search, tag, pagination)
router.get('/get-all-post', getAllIdeas);

export default router;
