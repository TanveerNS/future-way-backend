const TraitService = require("../services/traitService");
const asyncHandler = require("../middleware/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");

exports.createTrait = asyncHandler(async (req, res) => {
  const trait = await TraitService.createTrait(req.body);
  res.status(201).json(new ApiResponse(true, "Trait created", trait));
});

exports.listTraits = asyncHandler(async (req, res) => {
  const data = await TraitService.getTraits(req.query);
  res.json(new ApiResponse(true, "Traits fetched", data));
});

exports.getTrait = asyncHandler(async (req, res) => {
  const trait = await TraitService.getTraitById(req.params.id);
  if (!trait) return res.status(404).json(new ApiResponse(false, "Trait not found"));
  res.json(new ApiResponse(true, "Trait fetched", trait));
});

exports.updateTrait = asyncHandler(async (req, res) => {
  const trait = await TraitService.updateTrait(req.params.id, req.body);
  res.json(new ApiResponse(true, "Trait updated", trait));
});

exports.deleteTrait = asyncHandler(async (req, res) => {
  const trait = await TraitService.deleteTrait(req.params.id);
  res.json(new ApiResponse(true, "Trait deactivated", trait));
});

// Utility endpoint: get bucket for a score
exports.getBucket = asyncHandler(async (req, res) => {
  const trait = await TraitService.getTraitById(req.params.id);
  if (!trait) return res.status(404).json(new ApiResponse(false, "Trait not found"));
  const score = Number(req.query.score || 0);
  const bucket = TraitService.getBucketForScore(trait, score);
  res.json(new ApiResponse(true, "Bucket lookup", bucket));
});
