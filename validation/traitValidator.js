const Joi = require("joi");

exports.createTraitSchema = Joi.object({
  name: Joi.string().required(),
  code: Joi.string().required(),
  category: Joi.string().valid("personality", "aptitude", "interest", "orientation", "eq").required(),
  description: Joi.string().allow("").optional(),
  minScore: Joi.number().optional(),
  maxScore: Joi.number().optional(),
  buckets: Joi.array().items(
    Joi.object({
      label: Joi.string().required(),
      min: Joi.number().required(),
      max: Joi.number().required(),
      summary: Joi.string().allow("").optional(),
      developmentTips: Joi.array().items(Joi.string()).optional()
    })
  ).optional(),
  careerRecommendations: Joi.array().items(
    Joi.object({
      careerId: Joi.string().optional(),
      weight: Joi.number().optional()
    })
  ).optional()
});
