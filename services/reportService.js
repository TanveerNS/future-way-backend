const Trait = require("../models/Trait");
const Career = require("../models/Career");
const TestSession = require("../models/TestSession");

class ReportService {
  async generateReport(sessionId) {
    const session = await TestSession.findById(sessionId)
      .populate("assessmentId")
      .populate("userId")
      .lean();

    if (!session || session.status !== "completed") {
      throw new Error("Report not available. Test not completed.");
    }

    // STEP 1 — TRAITS
    const traitData = [];
    const traits = await Trait.find();

    for (const trait of traits) {
      const score = session.traitScores[trait.traitCode] || 0;

      const bucket =
        score <= 33 ? "Low" :
        score <= 66 ? "Medium" :
        "High";

      const bucketText =
        bucket === "Low" ? trait.lowText :
        bucket === "Medium" ? trait.mediumText :
        trait.highText;

      traitData.push({
        traitCode: trait.traitCode,
        name: trait.name,
        score,
        bucket,
        description: trait.description,
        bucketText
      });
    }

    // STEP 2 — CAREERS
    const careerMatches = [];

    for (const careerScore of session.careerScores) {
      const career = await Career.findById(careerScore.careerId).lean();

      if (career) {
        careerMatches.push({
          careerId: career._id,
          name: career.name,
          matchPercent: careerScore.matchPercent,
          overview: career.pdfSections?.overview,
          skills: career.pdfSections?.skills,
          careerPath: career.pdfSections?.careerPath,
          jobRoles: career.pdfSections?.jobRoles
        });
      }
    }

    // sort by match
    careerMatches.sort((a, b) => b.matchPercent - a.matchPercent);

    const topCareers = careerMatches.slice(0, 3).map(c => c.name);

    return {
      user: session.userId,
      assessment: session.assessmentId,
      completedAt: session.completedAt,
      traits: traitData,
      careerMatches,
      topCareers
    };
  }
}

module.exports = new ReportService();
