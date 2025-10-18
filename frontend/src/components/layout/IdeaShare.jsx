import React, { useState } from "react";
import { Heart, Share2 } from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useUser } from "../../contexts/UserContext";

const IdeaShare = ({ idea }) => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user: currentUser } = useUser();

  if (!idea) return null;
  const creator = idea.createdBy || {};

  const collaborateHandler = async () => {
    if (!idea._id) {
      alert("Invalid idea ID");
      return;
    }

    const token = localStorage.getItem("accessToken");
    if (!token) {
      alert("You must be logged in to collaborate.");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/room/create-room`,
        {
          ideaId: idea._id,
          participants: [currentUser._id, creator._id],
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const room = res.data.room;
      const chat = res.data.chat;

      if (!room?._id || !chat?._id) throw new Error("Room or chat creation failed");

      // Navigate to Room component with both roomId and chatId
      navigate("/room", { state: { roomId: room._id, chatId: chat._id } });
    } catch (err) {
      const msg = err?.response?.data?.message || err.message;
      alert(`❌ Failed to join room: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto bg-white border rounded-xl shadow-sm p-4 space-y-4">
      {/* Top: User Info */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <img
            className="w-12 h-12 rounded-full border object-cover"
            src={creator.profilePic || "https://via.placeholder.com/150"}
            alt={creator.name}
          />
          <div>
            <p className="font-semibold">{creator.name || "Unknown User"}</p>
            <p className="text-sm text-gray-500">{creator.email}</p>
          </div>
        </div>
        <button
          onClick={collaborateHandler}
          disabled={loading}
          className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition disabled:opacity-50"
        >
          {loading ? "Joining..." : "Collaborate +"}
        </button>
      </div>

      {/* Idea Content */}
      <div>
        <h3 className="text-lg font-semibold">{idea.title}</h3>
        <p className="text-gray-700">{idea.description}</p>
      </div>

      {/* Media */}
      {idea.image && !idea.video && (
        <img src={idea.image} alt="Idea" className="w-full rounded-lg border" />
      )}
      {idea.video && (
        <video controls className="w-full rounded-lg border">
          <source src={idea.video} type="video/mp4" />
        </video>
      )}

      {/* Like/Share */}
      <div className="flex gap-6 text-gray-500 pt-2 border-t">
        <button className="flex items-center gap-1 hover:text-red-500">
          <Heart className="w-5 h-5" />
          <span>Like</span>
        </button>
        <button className="flex items-center gap-1 hover:text-blue-500">
          <Share2 className="w-5 h-5" />
          <span>Share</span>
        </button>
      </div>
    </div>
  );
};

export default IdeaShare;
