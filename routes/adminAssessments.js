const express = require("express");
const router = express.Router();

const assessmentController = require("../controllers/assessmentController");
const { createAssessmentSchema } = require("../validation/assessment");
const { validate } = require("../middleware/validate");
// router.use(auth, role("admin")); 

router.post("/", validate(createAssessmentSchema), assessmentController.createAssessment);
router.get("/", assessmentController.getAssessments);
router.post("/:id/attach-traits", assessmentController.attachTraits);
router.get("/:id", assessmentController.getAssessment);
router.put("/:id", assessmentController.updateAssessment);
router.delete("/:id", assessmentController.deleteAssessment);
router.patch("/:id/toggle", assessmentController.toggleAssessmentStatus);

module.exports = router;
