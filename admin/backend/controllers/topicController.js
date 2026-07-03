import Topic from '../models/Topic.js';

// @desc    Get all topics
// @route   GET /api/topics
// @access  Private
const getTopics = async (req, res) => {
  const pageSize = Number(req.query.limit) || 10;
  const page = Number(req.query.page) || 1;

  const keyword = req.query.keyword
    ? {
        title: {
          $regex: req.query.keyword,
          $options: 'i',
        },
      }
    : {};

  const count = await Topic.countDocuments({ ...keyword });
  const topics = await Topic.find({ ...keyword })
    .populate('createdBy', 'name')
    .limit(pageSize)
    .skip(pageSize * (page - 1))
    .sort({ createdAt: -1 });

  res.json({ topics, page, pages: Math.ceil(count / pageSize), count });
};

// @desc    Create a new topic
// @route   POST /api/topics
// @access  Private/Admin
const createTopic = async (req, res) => {
  const { title, description, content, subject, imageUrl, status } = req.body;

  const topic = new Topic({
    title,
    description,
    content,
    subject,
    imageUrl: imageUrl || '',
    status: status || 'Active',
    createdBy: req.user._id,
  });

  const createdTopic = await topic.save();
  res.status(201).json(createdTopic);
};

// @desc    Update a topic
// @route   PUT /api/topics/:id
// @access  Private/Admin
const updateTopic = async (req, res) => {
  const { title, description, content, subject, imageUrl, status } = req.body;

  const topic = await Topic.findById(req.params.id);

  if (topic) {
    topic.title = title || topic.title;
    topic.description = description || topic.description;
    topic.content = content || topic.content;
    topic.subject = subject || topic.subject;
    topic.imageUrl = imageUrl || topic.imageUrl;
    topic.status = status || topic.status;

    const updatedTopic = await topic.save();
    res.json(updatedTopic);
  } else {
    res.status(404);
    throw new Error('Topic not found');
  }
};

// @desc    Delete a topic
// @route   DELETE /api/topics/:id
// @access  Private/Admin
const deleteTopic = async (req, res) => {
  const topic = await Topic.findById(req.params.id);

  if (topic) {
    await topic.deleteOne();
    res.json({ message: 'Topic removed' });
  } else {
    res.status(404);
    throw new Error('Topic not found');
  }
};

// @desc    Toggle topic status
// @route   PATCH /api/topics/:id/toggle-status
// @access  Private/Admin
const toggleTopicStatus = async (req, res) => {
  const topic = await Topic.findById(req.params.id);

  if (topic) {
    topic.status = topic.status === 'Active' ? 'Inactive' : 'Active';
    const updatedTopic = await topic.save();
    res.json(updatedTopic);
  } else {
    res.status(404);
    throw new Error('Topic not found');
  }
};

export {
  getTopics,
  createTopic,
  updateTopic,
  deleteTopic,
  toggleTopicStatus,
};
