const express = require("express");
const router = express.Router();
const careerController = require("../controllers/careerController");
const { validate } = require("../middleware/validate");
const { createCareerSchema } = require("../validation/career");

router.post("/", validate(createCareerSchema), careerController.createCareer);
router.get("/", careerController.listCareers);
router.get("/:id", careerController.getCareer);
router.put("/:id", validate(createCareerSchema), careerController.updateCareer);
router.delete("/:id", careerController.deleteCareer);

module.exports = router;
