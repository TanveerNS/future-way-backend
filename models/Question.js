const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assessment",
      required: true
    },

    questionText: { type: String, required: true },

    type: {
      type: String,
      enum: ["mcq", "likert", "truefalse", "imagechoice"],
      required: true
    },

    section: { type: Number, default: 1 }, // section number inside test

    options: [
      {
        text: String,
        value: Number,     // scoring value
        image: String      // only for imagechoice
      }
    ],

    shuffleOptions: { type: Boolean, default: false },

    traitMapping: [
      {
        traitCode: String,   // example: "EXT", "AGR", "NUM"
        weight: Number       // weight contribution to that trait
      }
    ],

    careerMapping: [         // optional (secondary layer)
      {
        careerId: { type: mongoose.Schema.Types.ObjectId, ref: "Career" },
        weight: Number
      }
    ],

    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Question", questionSchema);
