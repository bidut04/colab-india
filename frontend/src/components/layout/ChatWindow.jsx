import React, { useEffect, useRef } from "react";
import ChatMessage from "./ChatMessage";
import MessageInput from "./MessageInput";
import { useSocket } from "../../contexts/SocketContext";

export default function ChatWindow({ roomId, messages, setMessages, chatId }) {
  const bottomRef = useRef(null);
  const { socket } = useSocket();

  // ✅ Listen for new messages from socket
  useEffect(() => {
    if (!socket || !roomId) return;

    const handleNewMessage = (message) => {
      setMessages((prev) => [...prev, message]);
    };

    socket.on("messageReceived", handleNewMessage);

    return () => {
      socket.off("messageReceived", handleNewMessage);
    };
  }, [socket, roomId, setMessages]);

  // ✅ Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex-1 flex flex-col border-l border-r border-gray-700 p-4 overflow-hidden">
      {/* Header */}
      <div className="pb-4 border-b border-gray-700 flex items-center space-x-4">
        <h2 className="text-lg font-semibold">Group Chat</h2>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto my-4 space-y-3 pr-2">
        {messages.length === 0 ? (
          <p className="text-gray-400 text-center">No messages yet.</p>
        ) : (
          messages.map((msg, index) => (
            <ChatMessage
              key={index}
              from={msg.senderId === localStorage.getItem("userId") ? "me" : "other"}
              content={msg.content}
              emoji={msg.messageType === "emoji"}
            />
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Message Input */}
      <MessageInput roomId={roomId} chatId={chatId} setMessages={setMessages} />
    </div>
  );
}
