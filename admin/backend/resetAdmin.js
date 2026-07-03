import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const resetAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    const admin = await User.findOne({ role: 'Super Admin' });

    if (!admin) {
      console.log('No Super Admin found! Creating one...');
      const newAdmin = await User.create({
        name: 'Super Admin',
        email: 'admin@edunotify.com',
        password: 'admin@123',
        role: 'Super Admin',
        status: 'Active',
      });
      console.log('✅ Admin created!');
      console.log('Email   :', newAdmin.email);
      console.log('Password: admin@123');
    } else {
      // Reset password by modifying and saving (triggers bcrypt pre-save hook)
      admin.password = 'admin@123';
      await admin.save();
      console.log('✅ Admin password reset successfully!');
      console.log('----------------------------');
      console.log('Email   :', admin.email);
      console.log('Password: admin@123');
      console.log('Role    :', admin.role);
      console.log('Status  :', admin.status);
      console.log('----------------------------');
    }

    process.exit();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

resetAdmin();
