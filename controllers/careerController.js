const CareerService = require("../services/careerService");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../middleware/asyncHandler");

exports.createCareer = asyncHandler(async (req, res) => {
  const data = await CareerService.create(req.body);
  res.status(201).json(new ApiResponse(true, "Career created", data));
});

exports.listCareers = asyncHandler(async (req, res) => {
  const data = await CareerService.list(req.query);
  res.json(new ApiResponse(true, "Careers fetched", data));
});

exports.getCareer = asyncHandler(async (req, res) => {
  const data = await CareerService.get(req.params.id);
  res.json(new ApiResponse(true, "Career fetched", data));
});

exports.updateCareer = asyncHandler(async (req, res) => {
  const data = await CareerService.update(req.params.id, req.body);
  res.json(new ApiResponse(true, "Career updated", data));
});

exports.deleteCareer = asyncHandler(async (req, res) => {
  await CareerService.delete(req.params.id);
  res.json(new ApiResponse(true, "Career deleted"));
});
