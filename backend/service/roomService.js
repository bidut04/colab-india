// service/roomService.js
import Room from '../models/rooms.js';
import Idea from '../models/ideas.js';
import chatService from '../service/chatservice.js';
import { sendMessageToSocketId, socketIdMap } from '../socket.js';

const MAX_MEMBERS = 4;

export const getOrCreateRoomOnJoin = async (ideaId, userId) => {
  const idea = await Idea.findById(ideaId);
  if (!idea) throw new Error('Idea not found');

  if (!idea.createdBy) throw new Error('Idea has no creator');

  if (idea.createdBy.toString() === userId.toString()) {
    throw new Error('You cannot join your own idea room');
  }

  let room = await Room.findOne({ ideaId });
  let chat = null;

  // ✅ CREATE NEW ROOM AND CHAT
  if (!room) {
    room = new Room({
      ideaId,
      admin: idea.createdBy,
      members: [idea.createdBy, userId],
    });

    chat = await chatService.createChat({
      creatorId: idea.createdBy,
      participants: [idea.createdBy.toString(), userId.toString()],
      chatType: 'group',
      name: `Room Chat for Idea: ${idea.title || 'Untitled Idea'}`,
    });

    room.chatId = chat._id;
    await room.save();

    idea.roomId = room._id;
    await idea.save();

    console.log(`🆕 Created new room with ID: ${room._id} and Chat ID: ${chat._id}`);
    return { room, chat };
  }

  // ✅ ROOM EXISTS, FIX MISSING CHAT
  if (!room.chatId) {
    console.log(`🔧 Room ${room._id} exists but has no linked chat. Auto-fixing...`);
    chat = await chatService.createChat({
      creatorId: room.admin,
      participants: room.members.map(id => id.toString()),
      chatType: 'group',
      name: `Auto-fixed Chat for Idea: ${idea.title || 'Untitled Idea'}`,
    });

    room.chatId = chat._id;
    await room.save();

    console.log(`✅ Linked new chat to existing room ${room._id}`);
  } else {
    chat = await chatService.getChatById(room.chatId);
    if (!chat) {
      throw new Error('Failed to get chat by ID: Chat not found');
    }
  }

  // ✅ ADD USER TO ROOM IF NOT ALREADY A MEMBER
  const isMember = room.members.some(
    (memberId) => memberId.toString() === userId.toString()
  );

  if (!isMember) {
    if (room.members.length >= MAX_MEMBERS) {
      throw new Error('Room is full');
    }

    room.members.push(userId);
    await room.save();

    console.log(`➕ Added user ${userId} to room ${room._id}`);

    for (const memberId of room.members) {
      const memberIdStr = memberId.toString();

      if (memberIdStr === userId.toString()) continue;

      const socketId = socketIdMap.get(memberIdStr);
      if (socketId) {
        sendMessageToSocketId(socketId, {
          eventName: 'roomJoined',
          data: {
            roomId: room._id.toString(),
            newUserId: userId,
          },
        });
      }
    }
  } else {
    console.log(`👤 User ${userId} is already in room ${room._id}`);
  }

  return { room, chat };
};
