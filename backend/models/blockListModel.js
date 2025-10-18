// models/tokenBlocklistModel.js
import mongoose from 'mongoose';

const tokenBlocklistSchema = new mongoose.Schema({
  token: { type: String, required: true },
  expiresAt: { type: Date, required: true },
});

// Auto-remove expired tokens
tokenBlocklistSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const TokenBlocklist = mongoose.model('TokenBlocklist', tokenBlocklistSchema);
export default TokenBlocklist;
