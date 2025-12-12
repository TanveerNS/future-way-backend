const TestSession = require("../models/TestSession");
const Assessment = require("../models/Assessment");
const Question = require("../models/Question");
const Trait = require("../models/Trait");
const Career = require("../models/Career");

class TestService {

  async startSession(userId, assessmentId) {
    const assessment = await Assessment.findById(assessmentId);
    if (!assessment) {
      const err = new Error("Assessment not found");
      err.status = 404;
      throw err;
    }

    // Check if user already has an IN-PROGRESS test
    let session = await TestSession.findOne({
      userId,
      assessmentId,
      status: "in_progress",
      isLocked: false
    });

    if (session) {
      return { resumed: true, session };
    }

    // Create NEW test session
    session = await TestSession.create({
      userId,
      assessmentId,
      status: "in_progress",
      startedAt: new Date()
    });

    return { resumed: false, session };
  }


async saveAnswer(sessionId, payload) {
  const { questionId, selectedValue, optionText } = payload;

  const session = await TestSession.findById(sessionId);
  if (!session) {
    const err = new Error("Session not found");
    err.status = 404;
    throw err;
  }

  if (session.isLocked || session.status === "completed") {
    const err = new Error("Test is already submitted");
    err.status = 400;
    throw err;
  }

  // find question for trait mapping
  const question = await Question.findById(questionId);
  if (!question) {
    const err = new Error("Question not found");
    err.status = 404;
    throw err;
  }

  // check if answer already exists (update instead of push)
  const existing = session.responses.find(r => r.questionId.toString() === questionId);

  if (existing) {
    existing.selectedValue = selectedValue;
    existing.optionText = optionText;
    existing.traitMapping = question.traitMapping;
    existing.answeredAt = new Date();
  } else {
    session.responses.push({
      questionId,
      selectedValue,
      optionText,
      traitMapping: question.traitMapping,
      answeredAt: new Date()
    });
  }

  await session.save();
  return session;
}

async nextQuestion(sessionId) {
  const session = await TestSession.findById(sessionId);
  if (!session) {
    const err = new Error("Session not found");
    err.status = 404;
    throw err;
  }

  if (session.isLocked || session.status === "completed") {
    const err = new Error("Test is already submitted");
    err.status = 400;
    throw err;
  }

  session.currentQuestionIndex += 1;
  await session.save();

  return {
    message: "Moved to next question",
    currentQuestionIndex: session.currentQuestionIndex
  };
}

async submitTest(sessionId) {
  const session = await TestSession.findById(sessionId);
  if (!session) {
    const err = new Error("Session not found");
    err.status = 404;
    throw err;
  }

  if (session.isLocked || session.status === "completed") {
    const err = new Error("Test already submitted");
    err.status = 400;
    throw err;
  }

  // 🔥 Calculate trait scores
  const traitScores = await this.calculateTraitScores(session);
  session.careerScores = await this.calculateCareerScores(traitScores);
  // Update session
  session.status = "completed";
  session.isLocked = true;
  session.completedAt = new Date();
  session.traitScores = traitScores;

  await session.save();

  return session;
}


async calculateTraitScores(session) {

  const traitScores = {}; // EXT: 23, AGR: 14 ...
  
  for (const response of session.responses) {
    const { selectedValue, traitMapping } = response;

    if (!traitMapping) continue;

    for (const map of traitMapping) {
      if (!traitScores[map.traitCode]) {
        traitScores[map.traitCode] = 0;
      }
      traitScores[map.traitCode] += selectedValue * map.weight;
    }
  }

  // Optional: Normalize using Assessment trait ranges
  const assessment = await Assessment.findById(session.assessmentId);

  if (assessment?.traits?.length) {
    for (const traitDef of assessment.traits) {
      const code = traitDef.traitCode;
      const score = traitScores[code] || 0;

      const min = traitDef.minScore || 0;
      const max = traitDef.maxScore || 100;

      // normalize to 0–100
      traitScores[code] = Number(((score - min) / (max - min) * 100).toFixed(2));
    }
  }

  return traitScores;
}

async calculateCareerScores(traitScores) {
  const careers = await Career.find({ isActive: true });

  const results = [];

  for (const career of careers) {
    let totalWeight = 0;
    let earned = 0;

    for (const rule of career.matchRules) {
      totalWeight += rule.weight;

      const userScore = traitScores[rule.traitCode] ?? 0;

      // if user score falls inside the ideal range → full weight
      if (userScore >= rule.idealMin && userScore <= rule.idealMax) {
        earned += rule.weight;
      } else {
        // partial scoring based on closeness
        const diffMin = Math.abs(userScore - rule.idealMin);
        const diffMax = Math.abs(userScore - rule.idealMax);
        const diff = Math.min(diffMin, diffMax);

        // convert diff (0–100) to multiplier (1 to 0)
        const closeness = Math.max(0, 1 - diff / 100);

        earned += closeness * rule.weight;
      }
    }

    const matchPercent = totalWeight === 0 ? 0 :
      Number(((earned / totalWeight) * 100).toFixed(2));

    results.push({
      careerId: career._id,
      name: career.name,
      matchPercent
    });
  }

  // Sort best first
  results.sort((a, b) => b.matchPercent - a.matchPercent);

  return results;
}


}

module.exports = new TestService();
