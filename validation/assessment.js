const Joi = require("joi");

exports.createAssessmentSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow(""),
  category: Joi.string()
    .valid("personality", "interest", "aptitude", "orientation", "eq")
    .required(),
  duration: Joi.number().optional(),
  totalSections: Joi.number().optional(),
  instructions: Joi.string().allow(""),
  scoringMethod: Joi.string()
    .valid("sum", "average", "weighted", "custom")
    .optional(),
});
