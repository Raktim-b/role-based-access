const httpStatusCode = require("../utils/httpStatusCode");

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body || {});

  if (error) {
    return res.status(httpStatusCode.BAD_REQUEST).json({
      success: false,
      message: error.details[0].message,
    });
  }

  req.body = value;

  next();
};

module.exports = validate;
