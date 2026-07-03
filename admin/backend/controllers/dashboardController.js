import Student from '../models/Student.js';
import EmailNotification from '../models/EmailNotification.js';
import Topic from '../models/Topic.js';

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalNotifications = await EmailNotification.countDocuments();
    const totalTopics = await Topic.countDocuments();
    
    // Get unique subjects from topics
    const distinctSubjects = await Topic.distinct('subject');
    const totalSubjects = distinctSubjects.length;

    // Subject Distribution
    const subjectDistribution = await Topic.aggregate([
      {
        $group: {
          _id: '$subject',
          count: { $sum: 1 }
        }
      }
    ]);

    // Top Learners (by completedTopics length)
    const topLearners = await Student.aggregate([
      {
        $project: {
          name: 1,
          email: 1,
          completedTopicsCount: { $size: { $ifNull: ['$completedTopics', []] } }
        }
      },
      { $sort: { completedTopicsCount: -1 } },
      { $limit: 5 }
    ]);

    // Recent Activity Feed
    const recentStudents = await Student.find().sort({ createdAt: -1 }).limit(5).select('name createdAt');
    const recentTopics = await Topic.find().sort({ createdAt: -1 }).limit(5).select('title createdAt');
    const recentNotifications = await EmailNotification.find().sort({ createdAt: -1 }).limit(5).select('title createdAt');

    res.json({
      totalStudents,
      totalNotifications,
      totalTopics,
      totalSubjects,
      subjectDistribution,
      topLearners,
      recentActivity: {
        students: recentStudents,
        topics: recentTopics,
        notifications: recentNotifications
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500);
    throw new Error('Error fetching dashboard stats');
  }
};

export { getDashboardStats };
