import userModel from '../models/userModels.js';
import blocklistToken from '../models/blockListModel.js';
import jwt from 'jsonwebtoken';
// export const userMiddleware =async(req,res,next)=>{
//   try {
    

//      const token =
//       req.cookies.token ||
//       (req.headers.authorization && req.headers.authorization.split(" ")[1]);
//     if (!token) {
//         return res.status(401).json({ message: "Authorization denied" });
//         }
// const blockList =await blocklistToken.findOne({token});
// if (blockList) {
//         return res.status(401).json({ message: "Unauthorized - Token blocked" });
//         }
// const decoded = jwt.verify(token, process.env.JWT_SECRET);
//        if (!decoded) {
//          return res.status(401).json({ message: 'Invalid token' });
//        }
//        const user = await userModel.findById(decoded._id || decoded.userId).select("-password");
//        if (!user) return res.status(404).json({ message: 'User not found' });

//        req.user = user;
//        next();

//   } catch (error) {
//     next(error);
//   }
// }

// import userModel from '../models/userModels.js';
// import blocklistToken from '../models/blockListModel.js';
// import jwt from 'jsonwebtoken';

export const userMiddleware = async (req, res, next) => {
  try {
    const token =
      req.cookies.token ||
      (req.headers.authorization && req.headers.authorization.split(" ")[1]);

    if (!token) {
      return res.status(401).json({ message: "Authorization denied" });
    }

    // Check blocklist
    const blockList = await blocklistToken.findOne({ token });
    if (blockList) {
      return res.status(401).json({ message: "Unauthorized - Token blocked" });
    }

    // Verify access token
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await userModel.findById(decoded._id || decoded.userId).select("-password");
      if (!user) return res.status(404).json({ message: 'User not found' });

    req.user = user
      next();
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        // Token expired, ask client to refresh token explicitly
        return res.status(401).json({ message: 'Access token expired, please refresh token' });
      } else {
        return res.status(401).json({ message: 'Invalid token' });
      }
    }
  } catch (error) {
    next(error);
  }
};
