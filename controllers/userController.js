// controllers/userController.js
const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

exports.getProfile = async (req, res) => {
  // req.user is populated by authMiddleware
  res.json({ user: req.user });
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const updates = {};

    if (req.body.name) updates.name = req.body.name;
    if (req.body.role) updates.role = req.body.role;

    if (req.body.password) {
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(req.body.password, salt);
    }

    if (req.file) {
      // Save avatar path (relative) — e.g., /uploads/avatar-xxx.jpg
      updates.avatar = `/${req.file.path.replace(/\\/g, '/')}`;
      // Optionally: delete old avatar file if present
      const user = await User.findById(userId);
      if (user && user.avatar && user.avatar.startsWith('/')) {
        const oldPath = path.join(process.cwd(), user.avatar);
        if (fs.existsSync(oldPath)) {
          try { fs.unlinkSync(oldPath); } catch (e) {}
        }
      }
    }

    const updated = await User.findByIdAndUpdate(userId, updates, { new: true }).select('-password');
    res.json({ user: updated });
  } catch (err) {
    console.error('Update profile error', err);
    res.status(500).json({ message: 'Server error updating profile' });
  }
};
