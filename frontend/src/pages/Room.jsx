import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import ChatWindow from '../components/layout/ChatWindow';
import GroupInfoPanel from '../components/layout/GroupInfoPanel';
import { useSocket } from '../contexts/SocketContext';
import { useUser } from '../contexts/UserContext';

const Room = () => {
  const { socket, isConnected } = useSocket();
  const { user } = useUser();
  const location = useLocation();
  const roomId = location?.state?.roomId;
const chatId = location?.state?.chatId;

  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (!socket || !isConnected || !user?._id || !roomId) return;

    socket.emit('joinRoom', roomId, user._id);

    const handleMessageReceived = (message) => {
      setMessages((prev) => [...prev, message]);
    };

    socket.on('messageReceived', handleMessageReceived);
    return () => {
      socket.off('messageReceived', handleMessageReceived);
    };
  }, [socket, isConnected, user, roomId]);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/message/${chatId}?page=1&limit=50`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setMessages(res.data.data || []);
      } catch (err) {
        console.error('❌ Failed to fetch messages:', err.message);
      }
    };

    if (roomId && user?._id) fetchMessages();
  }, [roomId, user]);
  console.log('🟢 roomId:', roomId);
console.log('🟢 chatId:', chatId);


  if (!roomId) {
    return (
      <div className="text-center text-red-400 mt-10">
        ❌ Room ID not found in navigation state
      </div>
    );

  }

  return (
    <div className="h-screen flex bg-gray-900 text-white">
      <ChatWindow roomId={roomId} chatId={chatId} messages={messages} setMessages={setMessages} />
      <GroupInfoPanel roomId={roomId} />
    </div>
  );


};

export default Room;
