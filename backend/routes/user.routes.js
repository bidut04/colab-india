import express from 'express';
import { registerUser, loginUser, getProfile,googleLoginUser,authMe,refreshToken } from '../controllers/userController.js';
import { registerValidation, validateLogin } from '../validator/uservalidator.js'; // fixed typo: 'validator' not 'validaor'
import { userMiddleware } from '../middleware/auth.js'; // Assuming you have a middleware for authentication

const router = express.Router();

// Register route
router.post('/register', registerValidation, registerUser);

// Login route
router.post('/login', validateLogin, loginUser);


// google login
router.get('/auth/refresh-token', userMiddleware, refreshToken); // Use userMiddleware to protect this route
// Uncomment the line below if you want to use the authMe function directly

// router.get('/me', authMe);
router.post('/google-login', googleLoginUser);
router.get('/profile', userMiddleware, getProfile);

export default router;
