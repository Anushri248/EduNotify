import Student from '../models/Student.js';
import bcrypt from 'bcryptjs';
import { sendWelcomeEmail } from '../utils/emailService.js';

// @desc    Get all students with pagination and search
// @route   GET /api/students
// @access  Private/Admin
const getStudents = async (req, res) => {
  const pageSize = Number(req.query.limit) || 10;
  const page = Number(req.query.page) || 1;

  const keyword = req.query.keyword
    ? {
      $or: [
        { email: { $regex: req.query.keyword, $options: 'i' } },
        { name: { $regex: req.query.keyword, $options: 'i' } },
      ],
    }
    : {};

  const count = await Student.countDocuments({ ...keyword });
  const students = await Student.find({ ...keyword })
    .limit(pageSize)
    .skip(pageSize * (page - 1))
    .sort({ createdAt: -1 });

  res.json({ students, page, pages: Math.ceil(count / pageSize), count });
};

// @desc    Create a new student
// @route   POST /api/students
// @access  Private/Admin
const createStudent = async (req, res) => {
  const { name, email, phone, password, class: studentClass, subjectsEnrolled, status } = req.body;

  if (!name || !email || !phone || !password || !studentClass || !subjectsEnrolled?.length) {
    res.status(400);
    throw new Error('All fields are required');
  }

  const studentExists = await Student.findOne({ email });
  if (studentExists) {
    res.status(400);
    throw new Error('Student already exists');
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const student = await Student.create({
    name,
    email,
    phone,
    password: hashedPassword,
    class: studentClass,
    subjectsEnrolled,
    isBanned: status === 'Blocked',
  });

  if (student) {
    // Trigger welcome email asynchronously
    sendWelcomeEmail(student).catch((err) => {
      console.error('Failed to send welcome email:', err.message);
    });

    res.status(201).json(student);
  } else {
    res.status(400);
    throw new Error('Invalid student data');
  }
};

// @desc    Update a student
// @route   PUT /api/students/:id
// @access  Private/Admin
const updateStudent = async (req, res) => {
  const { name, email, phone, password, class: studentClass, subjectsEnrolled, status } = req.body;

  const student = await Student.findById(req.params.id);

  if (student) {
    student.name = name || student.name;
    student.email = email || student.email;
    student.phone = phone || student.phone;

    if (password) {
      const salt = await bcrypt.genSalt(10);
      student.password = await bcrypt.hash(password, salt);
    }

    if (studentClass) {
      student.class = studentClass;
    }

    if (subjectsEnrolled) {
      student.subjectsEnrolled = subjectsEnrolled;
    }

    if (status !== undefined) {
      student.isBanned = status === 'Blocked';
    }

    const updatedStudent = await student.save();
    res.json(updatedStudent);
  } else {
    res.status(404);
    throw new Error('Student not found');
  }
};

// @desc    Delete a student
// @route   DELETE /api/students/:id
// @access  Private/Admin
const deleteStudent = async (req, res) => {
  const student = await Student.findById(req.params.id);

  if (student) {
    await student.deleteOne();
    res.json({ message: 'Student removed' });
  } else {
    res.status(404);
    throw new Error('Student not found');
  }
};

// @desc    Ban or unban a student
// @route   PATCH /api/students/:id/ban
// @access  Private/Admin
const toggleBanStudent = async (req, res) => {
  const student = await Student.findById(req.params.id);

  if (student) {
    student.isBanned = !student.isBanned;
    const updatedStudent = await student.save();
    res.json(updatedStudent);
  } else {
    res.status(404);
    throw new Error('Student not found');
  }
};

export {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  toggleBanStudent,
};
