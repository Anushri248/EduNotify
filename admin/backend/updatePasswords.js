import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import Student from './models/Student.js';

dotenv.config();

const updatePasswords = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    const students = await Student.find({});
    
    // We update using findById and save so the pre('save') hook runs and hashes the password
    for (const student of students) {
      student.password = 'password123';
      // Also update role and status if not set correctly
      if (!student.role) student.role = 'student';
      if (!student.status) student.status = 'active';
      
      await student.save();
      console.log(`Updated student: ${student.email}`);
    }

    console.log('All students updated successfully');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

updatePasswords();
