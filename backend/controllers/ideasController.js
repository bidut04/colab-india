import Idea from '../models/ideas.js';
import User from '../models/userModels.js'



export const createIdea = async (req, res, next) => {
  try {
    const { title, description, tags, category } = req.body;

    // ✅ Check user from auth middleware
    const user = req.user;
    if (!user || !user._id) {
      return res.status(401).json({ message: 'Unauthorized. Please log in again.' });
    }

    const createdBy = user._id;

    // ✅ Required fields check
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required.' });
    }

    const video = req.files?.video?.[0]?.path || null;
    const image = req.files?.image?.[0]?.path || null;

    if (!video && !image) {
      return res.status(400).json({ message: 'At least one media file (video or image) is required.' });
    }

    // ✅ Format tags
    const tagArray = tags ? tags.split(',').map(tag => tag.trim()) : [];

    // ✅ Create idea
    let idea = await Idea.create({
      title,
      description,
      tags: tagArray,
      video,
      image,
      category: category || 'general',
      createdBy,
    });

    // ✅ Add idea to user's profile
    await User.findByIdAndUpdate(createdBy, {
      $push: { ideas: idea._id },
    });

    // ✅ Populate idea creator info
    idea = await idea.populate('createdBy', 'name email');

    // ✅ Emit idea to all connected sockets
    const io = req.app.get('io');
    if (io) {
      io.emit('newIdeaPosted', idea);
    }

    return res.status(201).json({
      message: 'Idea posted successfully.',
      idea,
    });

  } catch (error) {
    console.error('Error in createIdea:', error);
    return res.status(500).json({ message: 'Something went wrong while posting the idea.' });
  }
};

export const getAllIdeas = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = '-createdAt',
      search = '',
      tag = '',
      category = '',
    } = req.query;

    const filters = {};

    // 🔍 Full-text search on title or description
    if (search) {
      filters.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // 🏷️ Filter by tag
    if (tag) {
      filters.tags = tag;
    }

    // 🗂️ Optional category filter
    if (category) {
      filters.category = category;
    }

    // 📊 Total for pagination
    const total = await Idea.countDocuments(filters);

    // 📄 Get ideas
    const ideas = await Idea.find(filters)
      .populate('createdBy', 'name email') // add user info
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    res.status(200).json({
      success: true,
      ideas,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });

  } catch (error) {
    console.error('Error in getAllIdeas:', error);
    next(error);
  }
};
