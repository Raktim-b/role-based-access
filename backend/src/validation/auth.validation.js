const Joi = require("joi");

const registerSchema = Joi.object({
  username: Joi.string().trim().min(3).max(255).required(),

  password: Joi.string().max(72, "utf8").required(),
});

const loginSchema = Joi.object({
  username: Joi.string().trim().max(255).required(),

  password: Joi.string().max(72, "utf8").required(),
});

module.exports = {
  registerSchema,
  loginSchema,
};
