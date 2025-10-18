import mongoose from 'mongoose';


const ideaSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  category: {
    type: String,
    enum: ['Technology', 'Health', 'Education', 'Business', 'Art', 'Other'],
    default: 'Other',
  },
  tags: [String],
  video: { type: String },
  image: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
  collaborators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' }
}, { timestamps: true });

const Idea = mongoose.model('Idea', ideaSchema);
export default Idea;
