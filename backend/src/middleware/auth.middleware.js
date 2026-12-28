const jwt = require("jsonwebtoken");
const httpStatusCode = require("../utils/httpStatusCode");
const logger = require("../utils/logger");

const requireAdmin = (req, res, next) => {
  try {
    

    const token = req.cookies?.adminToken;

    if (!token) {
      return res.status(httpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: "Access token missing",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (
      decoded.type !== "access" ||
      decoded.role !== "admin" ||
      decoded.username !== process.env.ADMIN_USERNAME
    ) {
      return res.status(httpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: "Invalid access token",
      });
    }

    req.admin = decoded;

    next();
  } catch (error) {
    logger.warn(error.message);

    return res.status(httpStatusCode.UNAUTHORIZED).json({
      success: false,
      message: "Access token expired or invalid",
    });
  }
};

module.exports = { requireAdmin };
