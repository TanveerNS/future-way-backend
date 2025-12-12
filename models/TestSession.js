const mongoose = require("mongoose");

const testSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assessment",
      required: true
    },

    status: {
      type: String,
      enum: ["not_started", "in_progress", "completed"],
      default: "not_started"
    },

    currentQuestionIndex: { type: Number, default: 0 },

    responses: [
      {
        questionId: { type: mongoose.Schema.Types.ObjectId, ref: "Question" },
        selectedValue: Number,
        optionText: String,
        traitMapping: [
          { traitCode: String, weight: Number }
        ],
        answeredAt: Date
      }
    ],

    startedAt: Date,
    completedAt: Date,

    // Final results generated on submit
    traitScores: mongoose.Schema.Types.Mixed,
    careerScores: mongoose.Schema.Types.Mixed,

    isLocked: { type: Boolean, default: false }
  },

  { timestamps: true }
);

module.exports = mongoose.model("TestSession", testSessionSchema);
