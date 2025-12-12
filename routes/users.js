// routes/users.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const { getProfile, updateProfile } = require('../controllers/userController');

/**
 * @route GET /api/users/me
 * @desc Get current user's profile (protected)
 */
router.get('/me', auth, getProfile);

/**
 * @route PUT /api/users/me
 * @desc Update current user's profile. Use multipart/form-data if uploading avatar.
 * Fields: name, role, password. File field: avatar
 */
router.put('/me', auth, upload.single('avatar'), updateProfile);

module.exports = router;
