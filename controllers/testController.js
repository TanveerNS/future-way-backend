const TestService = require("../services/testService");
const asyncHandler = require("../middleware/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");

exports.startTest = asyncHandler(async (req, res) => {
  const { userId, assessmentId } = req.body;

  const { resumed, session } = await TestService.startSession(userId, assessmentId);

  res.json(
    new ApiResponse(
      true,
      resumed ? "Test resumed" : "Test session started",
      session
    )
  );
});


exports.saveAnswer = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const updated = await TestService.saveAnswer(sessionId, req.body);
  res.json(new ApiResponse(true, "Answer saved", updated));
});

exports.nextQuestion = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const data = await TestService.nextQuestion(sessionId);
  res.json(new ApiResponse(true, "Next question", data));
});

exports.submitTest = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;

  const session = await TestService.submitTest(sessionId);

  res.json(new ApiResponse(true, "Test submitted", session));
});

