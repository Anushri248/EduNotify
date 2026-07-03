import Student from '../models/Student.js';
import jwt from 'jsonwebtoken';

// Generate JWT
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Auth student & get token
// @route   POST /api/auth/student/login
// @access  Public
export const studentLogin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const student = await Student.findOne({ email });

    if (!student) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (student.isBanned || student.status === 'inactive') {
      return res.status(401).json({ message: 'You are banned please talk with the admin' });
    }

    if (student && (await student.matchPassword(password))) {
      res.json({
        success: true,
        message: 'Login successful',
        token: generateToken(student._id, student.role),
        student: {
          id: student._id,
          email: student.email,
          name: student.name,
          class: student.class,
          enrolledSubjects: student.subjectsEnrolled,
          role: student.role,
        },
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Logout student
// @route   POST /api/auth/student/logout
// @access  Private
export const studentLogout = async (req, res) => {
  // In stateless JWT, logout is usually handled client side by removing the token
  res.status(200).json({ success: true, message: 'Logged out successfully' });
};
