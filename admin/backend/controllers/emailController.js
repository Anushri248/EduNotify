import EmailNotification from '../models/EmailNotification.js';
import Student from '../models/Student.js';
import { sendNotificationEmail } from '../utils/emailService.js';

// @desc    Get eligible students based on class and subject criteria
// @route   GET /api/emails/eligible
// @access  Private/Admin
const getEligibleStudents = async (req, res, next) => {
  try {
    const { classes, subjects } = req.query;

    const query = { isBanned: false };

    // Support comma-separated strings or arrays for classes
    if (classes) {
      const classList = classes.split(',');
      query.class = { $in: classList };
    }

    // Support comma-separated strings or arrays for subjects
    if (subjects) {
      const subjectList = subjects.split(',');
      query.subjectsEnrolled = { $in: subjectList };
    }

    const students = await Student.find(query).select('name email class subjectsEnrolled');
    res.json({ count: students.length, students });
  } catch (error) {
    next(error);
  }
};

// @desc    Send email notification to matching active students
// @route   POST /api/emails/send
// @access  Private/Admin
const sendEmailNotification = async (req, res, next) => {
  try {
    const { title, body, emailType, targetClasses, targetSubjects, resourceLink, attachmentLink } = req.body;

    if (!title || !body || !emailType) {
      res.status(400);
      throw new Error('Title, body, and email type are required');
    }

    const query = { isBanned: false };

    if (targetClasses && targetClasses.length > 0) {
      query.class = { $in: targetClasses };
    }

    if (targetSubjects && targetSubjects.length > 0) {
      query.subjectsEnrolled = { $in: targetSubjects };
    }

    const students = await Student.find(query).select('name email');

    if (students.length === 0) {
      res.status(400);
      throw new Error('No active students match the selected target criteria');
    }

    const recipientEmails = students.map(s => s.email);
    const recipientsList = students.map(s => ({ name: s.name, email: s.email }));

    let status = 'Success';
    let messageId = null;
    try {
      // Send async using the helper utility
      const result = await sendNotificationEmail({
        to: recipientEmails,
        title,
        body,
        emailType,
        resourceLink,
        attachmentLink
      });
      if (result.id) {
        messageId = result.id;
      } else if (result.mock) {
        messageId = 'mock';
      }
    } catch (sendError) {
      console.error('Email delivery failed:', sendError);
      status = 'Failed';
    }

    // Log the notification record in Mongoose database
    const notification = await EmailNotification.create({
      title,
      body,
      emailType,
      targetClasses: targetClasses || [],
      targetSubjects: targetSubjects || [],
      recipientsCount: students.length,
      recipients: recipientsList,
      sentBy: req.user._id, // Set by protect middleware
      status,
      messageId,
      resourceLink,
      attachmentLink
    });

    if (status === 'Failed') {
      res.status(500);
      throw new Error('Email sending failed. Record logged under failed deliveries.');
    }

    res.status(201).json(notification);
  } catch (error) {
    next(error);
  }
};

// @desc    Get email notification history
// @route   GET /api/emails/history
// @access  Private/Admin
const getEmailHistory = async (req, res, next) => {
  try {
    const pageSize = 10;
    const page = Number(req.query.page) || 1;

    const count = await EmailNotification.countDocuments();
    const notifications = await EmailNotification.find()
      .populate('sentBy', 'name email')
      .limit(pageSize)
      .skip(pageSize * (page - 1))
      .sort({ createdAt: -1 });

    res.json({
      notifications,
      page,
      pages: Math.ceil(count / pageSize),
      count
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get statistics for dashboard cards
// @route   GET /api/emails/stats
// @access  Private/Admin
const getEmailStats = async (req, res, next) => {
  try {
    const activeStudents = await Student.countDocuments({ isBanned: false });

    // Sum recipientsCount across all successful notifications
    const allNotifications = await EmailNotification.find();
    let totalEmailsSent = 0;
    let failedDeliveries = 0;

    allNotifications.forEach(notif => {
      if (notif.status === 'Success') {
        totalEmailsSent += notif.recipientsCount;
      } else {
        failedDeliveries += notif.recipientsCount;
      }
    });

    // Sum emails sent today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const todayNotifications = await EmailNotification.find({
      createdAt: { $gte: startOfToday },
      status: 'Success'
    });

    let emailsSentToday = 0;
    todayNotifications.forEach(notif => {
      emailsSentToday += notif.recipientsCount;
    });

    res.json({
      totalEmailsSent,
      activeStudents,
      emailsSentToday,
      failedDeliveries
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get email notification details & sync with Brevo
// @route   GET /api/emails/:id/details
// @access  Private/Admin
const getEmailDetails = async (req, res, next) => {
  try {
    const notification = await EmailNotification.findById(req.params.id);
    if (!notification) {
      res.status(404);
      throw new Error('Email notification not found');
    }

    if (notification.messageId && notification.messageId !== 'mock') {
      // Fetch events from Brevo
      const apiKey = process.env.BREVO_API_KEY || process.env.BRAVO_API_KEY;
      if (apiKey && apiKey !== 'placeholder' && apiKey !== 'xkeysib-placeholder' && !apiKey.startsWith('re_')) {
        try {
          const response = await fetch(`https://api.brevo.com/v3/smtp/statistics/events?messageId=${encodeURIComponent(notification.messageId)}`, {
            headers: {
              'api-key': apiKey,
              'Accept': 'application/json'
            }
          });
          const data = await response.json();
          if (data && data.events) {
            // Map events to recipients
            const eventMap = {};
            // Process events sequentially. A single email may have multiple events (e.g. 'requests' then 'delivered')
            // 'delivered' and bounce events take precedence
            data.events.forEach(ev => {
              if (ev.event === 'delivered') eventMap[ev.email] = 'Delivered';
              else if (['hardBounces', 'hard_bounce', 'softBounces', 'soft_bounce', 'bounces', 'bounce', 'blocked', 'spam', 'invalid_email', 'error'].includes(ev.event)) {
                // Do not overwrite 'Delivered' with a bounce if it somehow happens (unlikely)
                if (eventMap[ev.email] !== 'Delivered') {
                  eventMap[ev.email] = 'Failed';
                }
              }
            });

            let updated = false;
            notification.recipients.forEach(rec => {
              if (eventMap[rec.email] && rec.status !== eventMap[rec.email]) {
                rec.status = eventMap[rec.email];
                updated = true;
              }
            });

            if (updated) {
              notification.markModified('recipients');
              await notification.save();
            }
          }
        } catch (apiError) {
          console.error('Failed to sync Brevo status:', apiError);
        }
      }
    }

    res.json(notification);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an email notification log
// @route   DELETE /api/emails/:id
// @access  Private/Admin
const deleteEmailNotification = async (req, res, next) => {
  try {
    const notification = await EmailNotification.findById(req.params.id);
    if (!notification) {
      res.status(404);
      throw new Error('Email notification not found');
    }

    await notification.deleteOne();
    res.json({ message: 'Email notification removed' });
  } catch (error) {
    next(error);
  }
};

export {
  getEligibleStudents,
  sendEmailNotification,
  getEmailHistory,
  getEmailStats,
  getEmailDetails,
  deleteEmailNotification
};
