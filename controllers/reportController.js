const ReportService = require("../services/reportService");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../middleware/asyncHandler");

exports.getReport = asyncHandler(async (req, res) => {
  const data = await ReportService.generateReport(req.params.sessionId);
  res.json(new ApiResponse(true, "Report generated", data));
});
