// routes/adminCareers.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware') // function returning middleware
const controller = require('../controllers/careerController');

// protect all career admin routes
router.use(auth, role('admin'));

// CRUD
router.post('/', controller.createCareer);
router.get('/', controller.listCareers);
router.get('/export', controller.exportCareersCsv); // export CSV
router.get('/:id', controller.getCareer);
router.put('/:id', controller.updateCareer);
router.delete('/:id', controller.deleteCareer);

module.exports = router;
