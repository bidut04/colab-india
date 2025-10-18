import { body, validationResult } from 'express-validator';
import User from '../models/userModels.js';
import blockList from '../models/blockListModel.js';
import jwt from 'jsonwebtoken';
// Validation middleware
export const validateRegister = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

export const validateLogin = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

// Register
export const registerUser = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(409).json({ message: 'User already registered' });

    const user = new User({ name, email, password });
    await user.save();

    const accessToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();

   user.refreshTokens.push(refreshToken);
await user.save();

    // Set refreshToken in cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // only true in prod
      sameSite: 'Strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(201).json({
      user: { _id: user._id, name: user.name, email: user.email },
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};


export const refreshTokenHandler = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) return res.status(401).json({ message: 'Refresh token missing' });

    const blockListed = await blockList.findOne({ token: refreshToken });
    if (blockListed) return res.status(401).json({ message: 'Refresh token blocked' });

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    const user = await User.findById(decoded._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // If using array:
    // if (!user.refreshTokens.includes(refreshToken)) return res.status(401).json({ message: 'Refresh token invalid' });

    // Generate new access token
    const accessToken = user.generateAuthToken();

    res.json({ accessToken });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Refresh token expired, please login again' });
    }
    next(error);
  }
};




//gooogle login 

// export const googleLoginUser = async (req, res, next) => {
//   try {
//     const { name, email, googleId } = req.body;

//     if (!email || !googleId)
//       return res.status(400).json({ message: 'Invalid Google login data' });

//     let user = await User.findOne({ email });

//     if (!user) {
//       user = new User({ name, email, googleId });
//     } else if (!user.googleId) {
//       user.googleId = googleId; // convert password user to Google user if needed
//     }

//     const accessToken = user.generateAuthToken();
//     const refreshToken = user.generateRefreshToken();

//     user.refreshToken = refreshToken;
//     await user.save();

//     res.cookie('refreshToken', refreshToken, {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === 'production',
//       sameSite: 'Strict',
//       maxAge: 7 * 24 * 60 * 60 * 1000,
//     });

//     res.status(200).json({
//       user: { _id: user._id, name: user.name, email: user.email },
//       accessToken,
//     });
//   } catch (error) {
//     next(error);
//   }
// };




// Your Google login controller
export const googleLoginUser = async (req, res, next) => {
  try {
    const { name, email, googleId } = req.body;

    if (!email || !googleId) {
      return res.status(400).json({ message: 'Invalid Google login data' });
    }

    let user = await User.findOne({ email });

    if (!user) {
      user = new User({ name, email, googleId, refreshTokens: [] }); // ✅ Initialize refreshTokens
    } else if (!user.googleId) {
      user.googleId = googleId; // upgrade existing user to Google login
    }

    const accessToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();
// ✅ Store access token in local storage

    if (!user.refreshTokens) {
      user.refreshTokens = []; // ✅ Defensive: ensure it's always an array
    }

    user.refreshTokens.push(refreshToken);
    await user.save();

    // ✅ Store refresh token in secure httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // ✅ Send both tokens in response
    res.status(200).json({
      message: 'Google login successful',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
      accessToken,
      refreshToken, // ✅ sending it also in the body
    });
  } catch (error) {
    next(error);
  }
};



// Login
export const loginUser = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(401).json({ message: 'Invalid email or password' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch)
      return res.status(401).json({ message: 'Invalid email or password' });

    const accessToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshTokens.push(refreshToken);
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      user: { _id: user._id, name: user.name, email: user.email },
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// Profile
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password -refreshToken');
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json(user);
  } catch (error) {
    next(error);
  }
};

// Logout

export const logoutUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const refreshToken = user.refreshTokens[0]; // Get the first refresh token
    if (refreshToken) {
      // ✅ Add the token to blocklist with expiry
      await blockList.create({
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      });
    }

    // ✅ Clear user's refreshTokens in DB
    user.refreshTokens = [];
    await user.save();

    // ✅ Clear cookie
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
    });

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

// import jwt from 'jsonwebtoken';
// import User from '../models/userModels.js';

export const authMe = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded._id || decoded.userId).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error('authMe error:', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
    next(error);
  }
};


export const refreshToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) return res.status(401).json({ message: 'No refresh token' });

    // Verify refresh token - customize secret or method based on your implementation
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    const user = await User.findById(decoded._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Check if refresh token exists in user's stored refreshTokens list
    if (!user.refreshTokens.includes(refreshToken)) {
      return res.status(403).json({ message: 'Invalid refresh token' });
    }

    const newAccessToken = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, { expiresIn: '15m' });

    res.json({ accessToken: newAccessToken });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(401).json({ message: 'Invalid or expired refresh token' });
  }
};


