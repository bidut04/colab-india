import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import connectDatabase from './config/dbConnect.js';
import userRouter from './routes/user.routes.js';
import ideasRouter from './routes/ideasRoutes.js';
import roomRouter from './routes/roomRoutes.js';
import authRouter from './routes/auth.route.js';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { auth } from 'google-auth-library';
import chatRouter from './routes/chat.routs.js'
import messageRouter from './routes/message.js'

dotenv.config();

const app = express();

// Security middleware
app.use(helmet());

// CORS setup - allow requests from frontend URL with credentials (cookies)
app.use(cors({
  origin: 'http://localhost:5173', // adjust if needed
  credentials: true,
}));

// Rate limiter - basic example, limits each IP to 100 requests per 15 minutes
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
}));

// Parse JSON and urlencoded form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie parser middleware for reading cookies
app.use(cookieParser());

// Connect to the database (assuming top-level await support)
await connectDatabase();

app.get('/', (req, res) => {
  res.send('Server is working ✅');
});

// API routes
app.use('/user', userRouter);
app.use('/ideas', ideasRouter);
app.use('/room', roomRouter);
app.use('/auth', authRouter);
app.use('/chat',chatRouter);
app.use('/message',messageRouter)

// Global error handler middleware
app.use((err, req, res, next) => {
  console.error('🔥 Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

export default app;
