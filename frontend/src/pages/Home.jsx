import React, { useEffect, useState } from 'react';
import TweetForm from '../components/layout/TweetForm.jsx';
import IdeaShare from '../components/layout/IdeaShare.jsx';
import axios from 'axios';
import { useUser } from '../contexts/UserContext.jsx';
import { useSocket } from '../contexts/SocketContext.jsx';

const Home = () => {
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useUser();
  const { socket, isConnected } = useSocket();

  useEffect(() => {
    const fetchIdeas = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/ideas/get-all-post`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          },
        });
        setIdeas(response?.data?.ideas);
      } catch (error) {
        console.error('Error fetching ideas:', error);
        setIdeas([]);
      } finally {
        setLoading(false);
      }
    };

    fetchIdeas();
  }, []);

  useEffect(() => {
    if (!socket || !isConnected) return;

    const handleNewIdea = (idea) => {
      console.log('📥 New idea posted:', idea);
      setIdeas((prevIdeas) => [idea, ...prevIdeas]);
    };

    socket.on('newIdeaPosted', handleNewIdea);

    return () => {
      socket.off('newIdeaPosted', handleNewIdea);
    };
  }, [socket, isConnected]);

  return (
    <div className="flex flex-col gap-4 max-w-xl mx-auto mt-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Home</h1>
        <p className="text-lg text-gray-600">Welcome to the home page!</p>
      </div>

      <TweetForm setIdeas={setIdeas} ideas={ideas} />

      {loading ? (
        <p className="text-center">Loading ideas...</p>
      ) : ideas.length === 0 ? (
        <p className="text-center text-gray-500">No ideas yet.</p>
      ) : (
        ideas.map((idea) => <IdeaShare key={idea._id} idea={idea} />)
      )}
    </div>
  );
};

export default Home;
