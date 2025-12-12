const express = require("express");
const router = express.Router();
const testController = require("../controllers/testController");

router.post("/start", testController.startTest);
router.post("/:sessionId/submit", testController.submitTest);
router.post("/:sessionId/next", testController.nextQuestion);
router.post("/:sessionId/save-answer", testController.saveAnswer);


module.exports = router;
