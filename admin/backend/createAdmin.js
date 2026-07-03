import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    // Check if admin already exists
    const existing = await User.findOne({ email: 'admin@edunotify.com' });
    if (existing) {
      console.log('Admin user already exists!');
      console.log('Email:', existing.email);
      console.log('Role:', existing.role);
      process.exit();
    }

    const admin = await User.create({
      name: 'Super Admin',
      email: 'admin@edunotify.com',
      password: 'admin@123',
      role: 'Super Admin',
      status: 'Active',
    });

    console.log('✅ Admin user created successfully!');
    console.log('----------------------------');
    console.log('Email   :', admin.email);
    console.log('Password: admin@123');
    console.log('Role    :', admin.role);
    console.log('----------------------------');
    process.exit();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

createAdmin();
