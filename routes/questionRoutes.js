const express = require("express");
const router = express.Router();
const questionController = require("../controllers/questionController");
const { validate } = require("../middleware/validate");
const { createQuestionSchema } = require("../validation/question");

router.post("/", questionController.createQuestion);
router.post("/order", questionController.listQuestions);
router.get("/:id", questionController.getQuestion);
router.put("/:id", questionController.updateQuestion);
router.delete("/:id", questionController.deleteQuestion);

module.exports = router;
