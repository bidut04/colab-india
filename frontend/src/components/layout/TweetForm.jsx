import React, { useState } from 'react';
import axios from 'axios';

const TweetForm = ({setIdeas,ideas}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tags: '',
    category: '',
  });

  const [image, setImage] = useState(null);
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (name === 'image') setImage(files[0]);
    if (name === 'video') setVideo(files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.description) {
      return setMessage('Title and description are required.');
    }

    if (!image && !video) {
      return setMessage('At least one media file (image or video) is required.');
    }

    try {
      setLoading(true);
      setMessage('');

      const form = new FormData();
      form.append('title', formData.title);
      form.append('description', formData.description);
      form.append('tags', formData.tags);
      form.append('category', formData.category);

      if (image) form.append('image', image);
      if (video) form.append('video', video);

      const token = localStorage.getItem('accessToken'); // make sure token is stored here
     const res = await axios.post(`${import.meta.env.VITE_API_URL}/ideas/post`, form, {
  headers: {
    'Content-Type': 'multipart/form-data',
    Authorization: `Bearer ${token}`,
  },

});
   const ideasRes = await axios.get(`${import.meta.env.VITE_API_URL}/ideas/get-all-post`);
  setIdeas(ideasRes.data.ideas);

      setMessage(res.data.message || 'Idea posted successfully!');
      setFormData({ title: '', description: '', tags: '', category: '' });
      setImage(null);
      setVideo(null);
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  // console.log(import.meta.env.VITE_API_URL); // should print http://localhost:3000


  return (
    <form onSubmit={handleSubmit} className="max-w-lg mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Post a New Idea</h2>

      {message && <p className="mb-4 text-red-500">{message}</p>}

      <input
        type="text"
        name="title"
        placeholder="Title"
        value={formData.title}
        onChange={handleChange}
        className="w-full mb-4 p-2 border rounded"
        required
      />

      <textarea
        name="description"
        placeholder="Description"
        value={formData.description}
        onChange={handleChange}
        className="w-full mb-4 p-2 border rounded"
        rows={4}
        required
      />

      <input
        type="text"
        name="tags"
        placeholder="Tags (comma-separated)"
        value={formData.tags}
        onChange={handleChange}
        className="w-full mb-4 p-2 border rounded"
      />

      <input
        type="text"
        name="category"
        placeholder="Category"
        value={formData.category}
        onChange={handleChange}
        className="w-full mb-4 p-2 border rounded"
      />

      <div className="mb-4">
        <label className="block mb-1 font-medium">Image (optional):</label>
        <input type="file" name="image" accept="image/*" onChange={handleFileChange} />
        {image && <p className="text-sm mt-1 text-gray-500">Selected: {image.name}</p>}
      </div>

      <div className="mb-4">
        <label className="block mb-1 font-medium">Video (optional):</label>
        <input type="file" name="video" accept="video/*" onChange={handleFileChange} />
        {video && <p className="text-sm mt-1 text-gray-500">Selected: {video.name}</p>}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
      >
        {loading ? 'Posting...' : 'Post Idea'}
      </button>
    </form>
  );
};

export default TweetForm;
