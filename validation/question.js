const Joi = require("joi");

exports.createQuestionSchema = Joi.object({
  assessmentId: Joi.string().required(),
  questionText: Joi.string().required(),
  type: Joi.string().valid("mcq", "likert", "truefalse", "imagechoice").required(),
  section: Joi.number().optional(),
  shuffleOptions: Joi.boolean().optional(),

  options: Joi.array().items(
    Joi.object({
      text: Joi.string().allow(""),
      value: Joi.number().required(),
      image: Joi.string().allow("")
    })
  ).min(1).required(),

  traitMapping: Joi.array().items(
    Joi.object({
      traitCode: Joi.string().required(),
      weight: Joi.number().required()
    })
  ),

  careerMapping: Joi.array().items(
    Joi.object({
      careerId: Joi.string().required(),
      weight: Joi.number().required()
    })
  )
});
