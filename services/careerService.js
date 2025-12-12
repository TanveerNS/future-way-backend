const Career = require("../models/Career");

class CareerService {
  async create(data) {
    return await Career.create(data);
  }

  async list({ page = 1, limit = 20, search = "" }) {
    const query = { isActive: true };

    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    const data = await Career.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Career.countDocuments(query);

    return { data, total, page, limit };
  }

  async get(id) {
    return await Career.findById(id);
  }

  async update(id, payload) {
    return await Career.findByIdAndUpdate(id, payload, { new: true });
  }

  async delete(id) {
    return await Career.findByIdAndUpdate(id, { isActive: false });
  }
}

module.exports = new CareerService();




// // services/careerService.js
// const Career = require("../models/Career");
// const TestSession = require("../models/TestSession");
// const Trait = require("../models/Trait");

// class CareerService {
//   /**
//    * Compute career matches for a finished session.
//    * @param {String} sessionId
//    * @param {Object} opts { topN: Number, includeExplanation: Boolean, baseWeight: Number }
//    */
//   async getCareerMatchesForSession(sessionId, opts = {}) {
//     const { topN = 10, includeExplanation = true, baseWeight = 1 } = opts;

//     const session = await TestSession.findById(sessionId);
//     if (!session) {
//       const err = new Error("TestSession not found");
//       err.status = 404;
//       throw err;
//     }
//     if (session.status !== "completed") {
//       const err = new Error("Session not completed yet");
//       err.status = 400;
//       throw err;
//     }

//     const traitScores = session.traitScores || {}; // normalized 0..100 expected

//     // fetch careers that have matchRules (or all careers)
//     const careers = await Career.find({ /* optional filters */ }).lean();

//     const scored = [];

//     for (const career of careers) {
//       const rules = (career.matchRules && career.matchRules.traits) || [];

//       if (!rules.length) {
//         // fallback: if career has no rules, give a small score or skip
//         continue;
//       }

//       // compute weighted sum
//       let weightedSum = 0;
//       let weightTotal = 0;
//       const explanation = [];

//       for (const r of rules) {
//         const code = r.traitCode;
//         const w = typeof r.weight === "number" ? r.weight : baseWeight;
//         const traitValue = typeof traitScores[code] === "number" ? traitScores[code] : 0;

//         weightedSum += traitValue * w;
//         weightTotal += w;

//         if (includeExplanation) {
//           explanation.push({
//             traitCode: code,
//             traitValue,
//             weight: w,
//             contribution: Number((traitValue * w).toFixed(2))
//           });
//         }
//       }

//       // normalize to 0..100
//       const raw = weightTotal > 0 ? weightedSum / weightTotal : 0;
//       const matchPercentage = Number((raw).toFixed(2)); // assume traitScores already 0..100

//       // optional: boost if interests/aptitudes match (not implemented here)
//       scored.push({
//         careerId: career._id,
//         careerName: career.name,
//         matchPercentage,
//         explanation: includeExplanation ? explanation : undefined,
//         careerSummary: career.shortDescription
//       });
//     }

//     // sort desc and pick topN
//     scored.sort((a, b) => b.matchPercentage - a.matchPercentage);
//     const top = scored.slice(0, topN);

//     return top;
//   }
// }

// module.exports = new CareerService();
