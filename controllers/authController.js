// controllers/authController.js
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { registerSchema, loginSchema } = require('../validation/auth');
const { logUserCounsellor, logAdmin } = require('../utils/logger');
const { success, error } = require('../utils/response');

exports.register = async (req, res) => {
  try {
    // Validate with Joi
    const { error, value } = registerSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const { name, email, password, role } = value;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(400).json({ message: 'Email already registered' });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = new User({ name, email: email.toLowerCase(), password: hashed, role });
    await user.save();
    const token = generateToken(user);

    // Log by role
    if (role === 'admin') logAdmin(`New admin registered: ${email}`, { userId: user._id });
    else logUserCounsellor(`New user/counsellor registered: ${email}`, { userId: user._id, role });

    return success(res, { user: user.toJSON(), token }, "Register successful", 201);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error registering user' });
  }
};

// Login for user & counsellor (reject admin)
exports.login = async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const { email, password } = value;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return error(res, 'Invalid credentials', 400);

    // Reject admin here; admin should use /api/auth/admin-login
    if (user.role === 'admin') return error(res, 'Invalid credentials', 400);

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return error(res, 'Invalid credentials', 400);

    const token = generateToken(user);
    logUserCounsellor(`User logged in: ${email}`, { userId: user._id, role: user.role });
    return success(res, { user: user.toJSON(), token }, "Login successful");
  } catch (err) {
    console.error(err);
    error(res, err.message, 500)
  }
};

// Login for admins only
exports.adminLogin = async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const { email, password } = value;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    if (user.role !== 'admin') return res.status(403).json({ message: 'Not an admin' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = generateToken(user);
    logAdmin(`Admin logged in: ${email}`, { userId: user._id });
    res.json({ user: user.toJSON(), token });
    return success(res, { user: user.toJSON(), token }, "Login successful");
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during admin login' });
  }
};
