// routes/adminUsers.js

const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');
const adminController = require('../controllers/adminUserController');

// All admin routes protected and require admin role
router.use(auth, role('admin'));

router.get('/', adminController.listUsers); // list with filters & pagination
router.get('/export', adminController.exportUsersCsv); // export CSV (respect filters)
router.post('/', upload.single('avatar'), adminController.createUser);
router.get('/:id', adminController.getUser);
router.put('/:id', upload.single('avatar'), adminController.updateUser);
router.delete('/:id', adminController.deleteUser);

module.exports = router;