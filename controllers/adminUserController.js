// controllers/adminUserController.js
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { createUserSchema, updateUserSchema } = require('../validation/user');
const { Parser } = require('json2csv');
const { logAdmin } = require('../utils/logger');

const buildFilters = (query) => {
  const filters = {};
  if (query.role) filters.role = query.role;
  if (query.email) filters.email = { $regex: query.email, $options: 'i' };
  if (query.name) filters.name = { $regex: query.name, $options: 'i' };

  // date range: createdFrom, createdTo in ISO or YYYY-MM-DD
  if (query.createdFrom || query.createdTo) {
    filters.createdAt = {};
    if (query.createdFrom) filters.createdAt.$gte = new Date(query.createdFrom);
    if (query.createdTo) {
      const to = new Date(query.createdTo);
      to.setHours(23,59,59,999);
      filters.createdAt.$lte = to;
    }
  }
  return filters;
};

exports.listUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, sortBy = 'createdAt', sortDir = 'desc' } = req.query;
    const filters = buildFilters(req.query);

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortDir === 'desc' ? -1 : 1 };

    const [total, users] = await Promise.all([
      User.countDocuments(filters),
      User.find(filters).select('-password').sort(sort).skip(skip).limit(parseInt(limit))
    ]);

    logAdmin(`Listed users by admin ${req.user.email}`, { adminId: req.user._id, filters, page, limit });
    res.json({ total, page: parseInt(page), limit: parseInt(limit), users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error listing users' });
  }
};

exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createUser = async (req, res) => {
  try {
    // If avatar uploaded, file in req.file
    const input = { ...req.body };
    const { error, value } = createUserSchema.validate(input);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const existing = await User.findOne({ email: value.email.toLowerCase() });
    if (existing) return res.status(400).json({ message: 'Email already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(value.password, salt);

    const userData = {
      name: value.name,
      email: value.email.toLowerCase(),
      password: hashed,
      role: value.role
    };

    if (req.file) {
      userData.avatar = `/${req.file.path.replace(/\\/g, '/')}`;
    }

    const user = new User(userData);
    await user.save();
    logAdmin(`Admin ${req.user.email} created user ${user.email}`, { adminId: req.user._id, userId: user._id });
    res.status(201).json({ user: user.toJSON() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error creating user' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { error, value } = updateUserSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const updates = { ...value };
    if (value.password) {
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(value.password, salt);
    }
    if (req.file) updates.avatar = `/${req.file.path.replace(/\\/g, '/')}`;

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    logAdmin(`Admin ${req.user.email} updated user ${user.email}`, { adminId: req.user._id, userId: user._id });
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating user' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    logAdmin(`Admin ${req.user.email} deleted user ${user.email}`, { adminId: req.user._id, userId: user._id });
    res.json({ message: 'User deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting user' });
  }
};

exports.exportUsersCsv = async (req, res) => {
  try {
    const filters = buildFilters(req.query);
    const users = await User.find(filters).select('-password').lean();

    const fields = ['_id', 'name', 'email', 'role', 'createdAt', 'avatar'];
    const parser = new Parser({ fields });
    const csv = parser.parse(users);

    res.header('Content-Type', 'text/csv');
    res.attachment('users_export.csv');
    logAdmin(`Admin ${req.user.email} exported users CSV`, { adminId: req.user._id, filters, count: users.length });
    return res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error exporting users' });
  }
};
