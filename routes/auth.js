// routes/auth.js
const express = require('express');
const router = express.Router();
const { register, login, adminLogin } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);           // for user & counsellor
router.post('/admin-login', adminLogin); // for admin only

module.exports = router;
