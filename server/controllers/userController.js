const bcrypt = require('bcryptjs');
const User   = require('../models/User');

// @desc    Get all active users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find({ isActive: true })
      .select('-password')
      .sort({ name: 1 });

    return res.status(200).json({ users });
  } catch (error) {
    console.error('getUsers error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new user
// @route   POST /api/users
// @access  Private/Admin
const createUser = async (req, res) => {
  try {
    const { name, email, password, role, team } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      team,
    });

    const userObj = user.toObject();
    delete userObj.password;

    return res.status(201).json({ user: userObj });
  } catch (error) {
    console.error('createUser error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Update user (name, role, team, isActive, password)
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
  try {
    const { name, role, team, isActive, password } = req.body;
    const updateData = { name, role, team, isActive };

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error('updateUser error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Soft-delete user (set isActive: false)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({ message: 'User deactivated successfully', user });
  } catch (error) {
    console.error('deleteUser error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getUsers, createUser, updateUser, deleteUser };
