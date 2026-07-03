import mongoose from 'mongoose';

const emailNotificationSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    body: {
      type: String,
      required: true,
    },
    emailType: {
      type: String,
      enum: ['Announcement', 'Study Material', 'Test Notification', 'General Update'],
      required: true,
    },
    targetClasses: [{
      type: String,
    }],
    targetSubjects: [{
      type: String,
    }],
    recipientsCount: {
      type: Number,
      required: true,
      default: 0,
    },
    recipients: [{
      name: { type: String },
      email: { type: String },
      status: { type: String, default: 'Pending' }
    }],
    messageId: {
      type: String,
    },
    sentBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['Success', 'Failed'],
      default: 'Success',
    },
    resourceLink: {
      type: String,
    },
    attachmentLink: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const EmailNotification = mongoose.model('EmailNotification', emailNotificationSchema);

export default EmailNotification;
