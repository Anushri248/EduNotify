import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const studentSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    class: {
      type: String,
      enum: ['11th Science', '12th Science'],
      required: true,
    },
    subjectsEnrolled: {
      type: [String],
      required: true,
    },
    completedTopics: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Topic',
      },
    ],
    isBanned: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      default: 'student',
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    completedTopics: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic'
    }],
  },
  {
    timestamps: true,
  }
);

// Match student entered password to hashed password in database
studentSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Encrypt password using bcrypt
studentSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

export default mongoose.model('Student', studentSchema);
