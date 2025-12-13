const Question = require("../models/Question");
const Assessment = require("../models/Assessment");

class QuestionService {
  async create(payload) {
    const assessment = await Assessment.findById(payload.assessmentId);
    if (!assessment) {
      const err = new Error("Assessment not found");
      err.status = 404;
      throw err;
    }

    return await Question.create(payload);
  }

  async list({ page = 1, limit = 20, search = "" }) {

  const query = { isActive: true };

    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    const data = await Question.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Question.countDocuments(query);

    return { data, total, page, limit };

  }

  async getById(id) {
    return Question.findById(id);
  }

  async update(id, payload) {
    return await Question.findByIdAndUpdate(id, payload, { new: true });
  }

  async delete(id) {
    return await Question.findByIdAndUpdate(id, { isActive: false });
  }
}

module.exports = new QuestionService();
