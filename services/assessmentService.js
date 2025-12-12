const Assessment = require("../models/Assessment");

class AssessmentService {

  async createAssessment(data) {
    return await Assessment.create(data);
  }

  async getAssessments({ page = 1, limit = 10, search = "" }) {
    const query = {
      isDeleted: false,
      ...(search && { title: { $regex: search, $options: "i" } })
    };

    return await Assessment.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });
  }

  async getAssessmentById(id) {
    return await Assessment.findOne({ _id: id, isDeleted: false });
  }

  async updateAssessment(id, data) {
    return await Assessment.findByIdAndUpdate(id, data, { new: true });
  }

  async deleteAssessment(id) {
    return await Assessment.findByIdAndUpdate(id, { isDeleted: true });
  }

  async toggleStatus(id) {
    const assessment = await Assessment.findById(id);
    assessment.isActive = !assessment.isActive;
    await assessment.save();
    return assessment;
  }
}

module.exports = new AssessmentService();
