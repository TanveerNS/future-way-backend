const mongoose = require("mongoose");

const traitSchema = new mongoose.Schema(
  {
    // Human readable name (e.g., "Extraversion")
    name: { type: String, required: true, index: true },

    // Short code to reference in question mapping (e.g., "EXT", "LOC")
    code: { type: String, required: true, uppercase: true, index: true },

    // Category helps group traits (personality, aptitude, eq, interest)
    category: {
      type: String,
      enum: ["personality", "aptitude", "interest", "orientation", "eq"],
      required: true
    },

    // A short explanation used in report generation
    description: { type: String },

    // Score boundaries (useful for mapping numeric score to buckets)
    minScore: { type: Number, default: 0 },
    maxScore: { type: Number, default: 100 },

    // Buckets allow mapping score ranges to labels and text blocks
    buckets: [
      {
        label: String,        // e.g., "Low", "Moderate", "High"
        min: Number,          // inclusive
        max: Number,          // inclusive
        summary: String,      // one-paragraph summary for reports
        developmentTips: [String] // list of tips to show in the PDF
      }
    ],

    // Link to career suggestions related to this trait (optional)
    careerRecommendations: [
      {
        careerId: { type: mongoose.Schema.Types.ObjectId, ref: "Career" },
        weight: { type: Number, default: 1 } // relative importance while matching
      }
    ],

    // Admin metadata
    isActive: { type: Boolean, default: true },
    version: { type: Number, default: 1 },
    meta: { type: mongoose.Schema.Types.Mixed } // for future extensibility
  },
  { timestamps: true }
);

module.exports = mongoose.model("Trait", traitSchema);
