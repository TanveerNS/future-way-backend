const mongoose = require("mongoose");

const careerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, index: true },

    shortDescription: String,
    longDescription: String,

    industry: String,
    cluster: String,
    tags: [String],

    // 🔥 MAIN PART FOR SCORING ENGINE
    matchRules: [
      {
        traitCode: String,    // e.g., EXT, CON, NUM
        idealMin: Number,     // required minimum
        idealMax: Number,     // desired maximum
        weight: Number        // importance (default = 1)
      }
    ],

    salaryRange: {
      min: Number,
      max: Number
    },

    pdfSections: {
      overview: String,
      skills: String,
      careerPath: String,
      jobRoles: String
    },

    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Career", careerSchema);
