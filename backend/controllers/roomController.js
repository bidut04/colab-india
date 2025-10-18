// controllers/roomController.js
import { getOrCreateRoomOnJoin } from '../service/roomService.js';

export const joinRoom = async (req, res) => {
  try {
    const { ideaId } = req.body;
    const userId = req.user._id;

    if (!ideaId) {
      return res.status(400).json({ message: 'Idea ID is required' });
    }

    const { room, chat } = await getOrCreateRoomOnJoin(ideaId, userId);

    if (!room || !chat) {
      return res.status(500).json({ message: 'Room or chat creation failed' });
    }

    res.status(200).json({ room, chat }); // ✅ return both room and chat
  } catch (err) {
    console.error('❌ joinRoom error:', err.message);
    res.status(400).json({ message: err.message || 'Unable to join room' });
  }
};
