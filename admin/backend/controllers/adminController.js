import User from '../models/User.js';

// @desc    Get all admin users
// @route   GET /api/admins
// @access  Private/Super Admin
const getAdmins = async (req, res) => {
  const pageSize = Number(req.query.limit) || 10;
  const page = Number(req.query.page) || 1;

  const keyword = req.query.keyword
    ? {
        $or: [
          { name: { $regex: req.query.keyword, $options: 'i' } },
          { email: { $regex: req.query.keyword, $options: 'i' } },
        ],
      }
    : {};

  const count = await User.countDocuments({ ...keyword });
  const admins = await User.find({ ...keyword })
    .select('-password')
    .limit(pageSize)
    .skip(pageSize * (page - 1))
    .sort({ createdAt: -1 });

  res.json({ admins, page, pages: Math.ceil(count / pageSize), count });
};

// @desc    Create a new admin user
// @route   POST /api/admins
// @access  Private/Super Admin
const createAdmin = async (req, res) => {
  const { name, email, password, role, status } = req.body;

  const adminExists = await User.findOne({ email });

  if (adminExists) {
    res.status(400);
    throw new Error('Admin already exists');
  }

  const admin = await User.create({
    name,
    email,
    password,
    role: role || 'Viewer',
    status: status || 'Active',
  });

  if (admin) {
    res.status(201).json({
      _id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      status: admin.status,
    });
  } else {
    res.status(400);
    throw new Error('Invalid admin data');
  }
};

// @desc    Update an admin user
// @route   PUT /api/admins/:id
// @access  Private/Super Admin
const updateAdmin = async (req, res) => {
  const { name, email, role, status } = req.body;

  const admin = await User.findById(req.params.id);

  if (admin) {
    admin.name = name || admin.name;
    admin.email = email || admin.email;
    admin.role = role || admin.role;
    admin.status = status || admin.status;

    // Optional: allow password update here if provided

    const updatedAdmin = await admin.save();
    res.json({
      _id: updatedAdmin._id,
      name: updatedAdmin.name,
      email: updatedAdmin.email,
      role: updatedAdmin.role,
      status: updatedAdmin.status,
    });
  } else {
    res.status(404);
    throw new Error('Admin not found');
  }
};

// @desc    Delete an admin user
// @route   DELETE /api/admins/:id
// @access  Private/Super Admin
const deleteAdmin = async (req, res) => {
  const admin = await User.findById(req.params.id);

  if (admin) {
    // Prevent deleting yourself
    if (admin._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('Cannot delete your own account');
    }
    
    await admin.deleteOne();
    res.json({ message: 'Admin removed' });
  } else {
    res.status(404);
    throw new Error('Admin not found');
  }
};

export {
  getAdmins,
  createAdmin,
  updateAdmin,
  deleteAdmin,
};
