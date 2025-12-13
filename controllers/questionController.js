const QuestionService = require("../services/questionService");
const asyncHandler = require("../middleware/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const bodyParser = require('body-parser');
const Razorpay = require('razorpay');
const crypto = require('crypto');

exports.createQuestion = asyncHandler(async (req, res) => {
  const question = await QuestionService.create(req.body);
  res
    .status(201)
    .json(new ApiResponse(true, "Question created successfully", question));
});

exports.listQuestions = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, sortBy = "createdAt", sortOrder = "asc" } = { page : 1, limit : 20, sortBy : "createdAt", sortOrder : "asc" };
  const questions = await QuestionService.list({
    page,
    limit,
    sortBy,
    sortOrder,
  });

  res
    .status(200)
    .json(new ApiResponse(true, "Questions fetched successfully", questions));
});

exports.getQuestion = asyncHandler(async (req, res) => {
  const q = await QuestionService.getById(req.params.id);
  if (!q) return res.status(404).json(new ApiResponse(false, "Not found"));
  res.json(new ApiResponse(true, "Question fetched", q));
});

exports.updateQuestion = asyncHandler(async (req, res) => {
  const q = await QuestionService.update(req.params.id, req.body);
  res.json(new ApiResponse(true, "Updated", q));
});

exports.deleteQuestion = asyncHandler(async (req, res) => {
  await QuestionService.delete(req.params.id);
  res.json(new ApiResponse(true, "Deleted"));
});
