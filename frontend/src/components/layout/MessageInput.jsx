import React, { useState } from "react";
import axios from "axios";
import { useSocket } from "../../contexts/SocketContext";
import { useUser } from "../../contexts/UserContext";

export default function MessageInput({ roomId, setMessages, chatId }) {
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const { socket } = useSocket();
  const { user } = useUser();

  const handleSend = async () => {
    const trimmed = content.trim();
    if (!trimmed || !user || !roomId || sending) return;

    const newMessage = {
      senderId: user._id,
      chatId: chatId,
      roomId: roomId,
      content: trimmed,
      messageType: "text",
      attachments: [],
    };

    try {
      setSending(true);

      // Emit real-time
      socket.emit("sendMessage", newMessage);

      // Save to DB
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/message/send`,
        newMessage,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
          },
        }
      );

      // Optional: instantly add to messages
      console.log("🚨 setMessages is", typeof setMessages);

      setMessages((prev) => [...prev, res.data.message]);
      setContent("");
    } catch (err) {
      console.error("❌ Failed to send message:", err);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="mt-2 flex items-center border-t border-gray-700 pt-2 px-3">
      <input
        type="text"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Write your message..."
        className="flex-1 bg-gray-800 p-2 rounded text-white outline-none"
        disabled={sending}
      />
      <button
        onClick={handleSend}
        className="ml-2 bg-blue-600 px-3 py-1 rounded text-white disabled:opacity-50"
        disabled={sending}
      >
        Send
      </button>
    </div>
  );
}
