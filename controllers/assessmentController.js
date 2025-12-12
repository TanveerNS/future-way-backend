const { createAssessment, getAssessments, getAssessmentById, updateAssessment, deleteAssessment, toggleStatus } = require("../services/assessmentService");
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require("../middleware/asyncHandler");
const traitService = require("../services/traitService");

exports.createAssessment = asyncHandler(async (req, res) => {
  const assessment = await createAssessment(req.body);
  res.status(201).json(new ApiResponse(true, "Assessment created", assessment));
});

exports.getAssessments = asyncHandler(async (req, res) => {
  const assessments = await getAssessments(req.query);
  res.json(new ApiResponse(true, "Fetched assessments", assessments));
});

exports.getAssessment = asyncHandler(async (req, res) => {
  const assessment = await getAssessmentById(req.params.id);
  if (!assessment) return res.status(404).json(new ApiResponse(false, "Not found"));

  res.json(new ApiResponse(true, "Fetched assessment", assessment));
});

exports.updateAssessment = asyncHandler(async (req, res) => {
  const assessment = await updateAssessment(req.params.id, req.body);
  res.json(new ApiResponse(true, "Updated", assessment));
});

exports.deleteAssessment = asyncHandler(async (req, res) => {
  await deleteAssessment(req.params.id);
  res.json(new ApiResponse(true, "Deleted successfully"));
});

exports.toggleAssessmentStatus = asyncHandler(async (req, res) => {
  const updated = await toggleStatus(req.params.id);
  res.json(new ApiResponse(true, "Status updated", updated));
});

exports.attachTraits = asyncHandler(async (req, res) => {
  const { traitCodes } = req.body;
  const assessmentId = req.params.id;

  const updated = await traitService.attachTraitsToAssessment(assessmentId, traitCodes);

  res.json(new ApiResponse(true, "Traits linked successfully", updated));
});
