const Trait = require("../models/Trait");
const Assessment = require("../models/Assessment");

class TraitService {
  async createTrait(payload) {
    // Optionally check for duplicate code
    const existing = await Trait.findOne({ code: payload.code });
    if (existing) {
      const err = new Error("Trait code already exists");
      err.status = 409;
      throw err;
    }
    return await Trait.create(payload);
  }

  async getTraits({ page = 1, limit = 20, search = "", category } = {}) {
    const query = { isActive: true };

    if (search) query.$or = [{ name: { $regex: search, $options: "i" } }, { code: { $regex: search, $options: "i" } }];
    if (category) query.category = category;

    const docs = await Trait.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Trait.countDocuments(query);

    return { data: docs, total, page, limit };
  }

  async getTraitById(id) {
    return await Trait.findById(id);
  }

  async updateTrait(id, payload) {
    // bump version if important keys changed
    const trait = await Trait.findById(id);
    if (!trait) {
      const err = new Error("Trait not found");
      err.status = 404;
      throw err;
    }

    // Simple version bump policy: bump if payload contains buckets or description or name
    const keysToBump = ["buckets", "description", "name"];
    const shouldBump = Object.keys(payload).some(k => keysToBump.includes(k));
    if (shouldBump) payload.version = (trait.version || 1) + 1;

    Object.assign(trait, payload);
    await trait.save();
    return trait;
  }

  async deleteTrait(id) {
    return await Trait.findByIdAndUpdate(id, { isActive: false }, { new: true });
  }

  // Utility: given a numeric score, return the bucket and its text
  getBucketForScore(trait, score) {
    if (!trait || !Array.isArray(trait.buckets)) return null;
    return trait.buckets.find(b => score >= b.min && score <= b.max) || null;
  }

  // Integration helper: attach trait definitions into an assessment
  async attachTraitsToAssessment(assessmentId, traitCodes) {
    const assessment = await Assessment.findById(assessmentId);
    if (!assessment) {
      const err = new Error("Assessment not found");
      err.status = 404;
      throw err;
    }

    // Resolve trait definitions
    const traits = await Trait.find({ code: { $in: traitCodes } });
    const mapped = traits.map(t => ({
      traitName: t.name,
      traitCode: t.code,
      minScore: t.minScore,
      maxScore: t.maxScore,
      description: t.description
    }));

    assessment.traits = mapped;
    await assessment.save();
    return assessment;
  }
}

module.exports = new TraitService();
