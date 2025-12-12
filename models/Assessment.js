const mongoose = require("mongoose");

const assessmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,

    category: {
      type: String,
      enum: ["personality", "interest", "aptitude", "orientation", "eq"],
      required: true
    },

    duration: Number, // in minutes

    totalSections: { type: Number, default: 1 },

    instructions: String,

    scoringMethod: {
      type: String,
      enum: ["sum", "average", "weighted", "custom"],
      default: "weighted"
    },

    traits: [
      {
        traitName: String,
        traitCode: String,
        minScore: Number,
        maxScore: Number,
        description: String,
        developmentTips: [String]
      }
    ],

    version: { type: Number, default: 1 },

    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assessment", assessmentSchema);
