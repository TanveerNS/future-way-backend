const Joi = require("joi");

exports.createCareerSchema = Joi.object({
  name: Joi.string().required(),
  shortDescription: Joi.string().allow(""),
  longDescription: Joi.string().allow(""),
  industry: Joi.string().allow(""),
  cluster: Joi.string().allow(""),
  tags: Joi.array().items(Joi.string()),

  matchRules: Joi.array().items(
    Joi.object({
      traitCode: Joi.string().required(),
      idealMin: Joi.number().min(0).max(100).required(),
      idealMax: Joi.number().min(0).max(100).required(),
      weight: Joi.number().default(1)
    })
  ),

  salaryRange: Joi.object({
    min: Joi.number(),
    max: Joi.number()
  }).allow(null),

  pdfSections: Joi.object({
    overview: Joi.string().allow(""),
    skills: Joi.string().allow(""),
    careerPath: Joi.string().allow(""),
    jobRoles: Joi.string().allow("")
  }).allow(null)
});
