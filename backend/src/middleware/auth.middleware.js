const jwt = require("jsonwebtoken");
const User = require("../model/user.model");
const httpStatusCode = require("../utils/httpStatusCode");
const logger = require("../utils/logger");

const requireAdmin = async (req, res, next) => {
  try {
    res.set("Cache-Control", "no-store");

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

    if (decoded.type !== "access" || !Number.isInteger(decoded.id)) {
      return res.status(httpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: "Invalid access token",
      });
    }

    const user = await User.findByPk(decoded.id, {
      attributes: ["id", "username"],
    });

    if (!user) {
      return res.status(httpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: "User not found",
      });
    }

    req.admin = user;

    next();
  } catch (error) {
    logger.warn(error.message);

    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(httpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: "Access token expired or invalid",
      });
    }

    return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Authentication failed",
    });
  }
};

module.exports = { requireAdmin };
