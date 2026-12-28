const Joi = require("joi");

const registerSchema = Joi.object({
  username: Joi.string().trim().min(3).max(255).required(),

  password: Joi.string()
    .min(8)
    .max(72, "utf8")
    .pattern(/^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=]).+$/)
    .required()
    .messages({
      "string.min": "Password must contain at least 8 characters",
      "string.max": "Password must not exceed 72 bytes",
      "string.pattern.base":
        "Password must contain letters, numbers and a special character",
    }),
});

const loginSchema = Joi.object({
  username: Joi.string().trim().max(255).required(),

  password: Joi.string().max(72, "utf8").required(),
});

module.exports = {
  registerSchema,
  loginSchema,
};
