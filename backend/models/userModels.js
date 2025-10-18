import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
       password: {
      type: String,
      minlength: 6,
      required: function () {
        // Password is only required if not using Google
        return !this.googleId;
      },
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true, // allows multiple users with null googleId
    },
    role: {
      type: String,
      enum: ['user', 'admin', 'moderator'],
      default: 'user',
    },
    ideas: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Idea',
      },
    ],
    socketId:{
      type:String
    },
    refreshTokens: [{ type: String }],
  },
  {
    timestamps: true,
  }
);

// ✅ Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(12); // increased salt rounds for security
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    return next(err);
  }
});

// ✅ Instance Method - Compare password
userSchema.methods.comparePassword = async function (inputPassword) {
  return await bcrypt.compare(inputPassword, this.password);
};

// ✅ Instance Method - Generate Access Token
userSchema.methods.generateAuthToken = function () {
  return jwt.sign(
    {
      _id: this._id,
     
    },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );
};

// ✅ Instance Method - Generate Refresh Token
userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    { _id: this._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );
};

// ✅ Static Method - Hash Password (for services)
userSchema.statics.hashPassword = async function (plainPassword) {
  return await bcrypt.hash(plainPassword, 12);
};

const User = mongoose.model('User', userSchema);
export default User;
