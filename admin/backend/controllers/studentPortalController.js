import Topic from '../models/Topic.js';
import Student from '../models/Student.js';

// @desc    Get student dashboard data
// @route   GET /api/student/dashboard
// @access  Private (Student)
export const getDashboardData = async (req, res) => {
  try {
    const student = req.student;
    
    // Get all topics for the subjects the student is enrolled in
    const enrolledTopics = await Topic.find({
      subject: { $in: student.subjectsEnrolled }
    }).sort({ createdAt: -1 }).limit(5);

    const totalEnrolledTopics = await Topic.countDocuments({
      subject: { $in: student.subjectsEnrolled }
    });

    res.status(200).json({
      success: true,
      data: {
        student: {
          name: student.name,
          email: student.email,
          class: student.class,
          enrolledSubjects: student.subjectsEnrolled,
        },
        enrolledTopics,
        totalEnrolledTopics,
        totalSubjects: student.subjectsEnrolled.length,
        totalCompletedTopics: student.completedTopics ? student.completedTopics.length : 0,
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching dashboard data' });
  }
};

// @desc    Get student enrolled topics
// @route   GET /api/student/topics
// @access  Private (Student)
export const getTopics = async (req, res) => {
  try {
    const student = req.student;
    const { subject, search, page = 1, limit = 10 } = req.query;

    let query = {
      subject: { $in: student.subjectsEnrolled }
    };

    if (subject && subject !== 'All Subjects') {
      // Make sure the requested subject is one they are enrolled in
      if (!student.subjectsEnrolled.includes(subject)) {
        return res.status(403).json({ message: 'You are not enrolled in this subject' });
      }
      query.subject = subject;
    }

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const topics = await Topic.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const topicsWithCompletion = topics.map(topic => {
      const isCompleted = student.completedTopics && student.completedTopics.includes(topic._id);
      return { ...topic.toObject(), isCompleted };
    });

    const total = await Topic.countDocuments(query);

    res.status(200).json({
      success: true,
      data: topicsWithCompletion,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching topics' });
  }
};

// @desc    Get single topic
// @route   GET /api/student/topics/:id
// @access  Private (Student)
export const getTopicById = async (req, res) => {
  try {
    const student = req.student;
    const topic = await Topic.findById(req.params.id);

    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    if (!student.subjectsEnrolled.includes(topic.subject)) {
      return res.status(403).json({ message: 'You are not enrolled in this subject' });
    }

    const isCompleted = student.completedTopics && student.completedTopics.includes(topic._id);

    res.status(200).json({
      success: true,
      data: { ...topic.toObject(), isCompleted }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching topic' });
  }
};

// @desc    Get student subjects
// @route   GET /api/student/subjects
// @access  Private (Student)
export const getSubjects = async (req, res) => {
  try {
    const student = req.student;

    const subjectCounts = await Topic.aggregate([
      {
        $match: { subject: { $in: student.subjectsEnrolled } }
      },
      {
        $group: {
          _id: '$subject',
          count: { $sum: 1 }
        }
      }
    ]);

    const enrolledSubjects = student.subjectsEnrolled.map(sub => {
      const topicData = subjectCounts.find(s => s._id === sub);
      return {
        name: sub,
        topicCount: topicData ? topicData.count : 0,
        status: 'active'
      };
    });

    const totalTopics = enrolledSubjects.reduce((acc, curr) => acc + curr.topicCount, 0);

    res.status(200).json({
      success: true,
      data: {
        enrolledSubjects,
        totalSubjects: student.subjectsEnrolled.length,
        totalTopics
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching subjects' });
  }
};

// @desc    Get student profile
// @route   GET /api/student/profile
// @access  Private (Student)
export const getProfile = async (req, res) => {
  try {
    const student = req.student;
    res.status(200).json({
      success: true,
      data: {
        name: student.name,
        email: student.email,
        class: student.class,
        enrolledSubjects: student.subjectsEnrolled,
        status: student.isBanned || student.status === 'inactive' ? 'inactive' : 'active',
        joinedDate: student.createdAt,
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching profile' });
  }
};

// @desc    Mark topic as complete
// @route   POST /api/student/topics/:id/complete
// @access  Private (Student)
export const markTopicComplete = async (req, res) => {
  try {
    const student = req.student;
    const topic = await Topic.findById(req.params.id);

    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    if (!student.subjectsEnrolled.includes(topic.subject)) {
      return res.status(403).json({ message: 'You are not enrolled in this subject' });
    }

    if (!student.completedTopics.includes(topic._id)) {
      student.completedTopics.push(topic._id);
      await student.save();
    }

    res.status(200).json({
      success: true,
      message: 'Topic marked as complete'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error marking topic complete' });
  }
};


