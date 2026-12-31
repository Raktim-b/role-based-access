const { User } = require("../model");
const logger = require("../utils/logger");
const httpStatusCode = require("../utils/httpStatusCode");

const requireApprovalAdmin = async (req, res, next) => {
  try {
    const userId = req.admin?.id;

    if (!userId) {
      return res.status(httpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: "Authentication required",
      });
    }

    const user = await User.findByPk(userId, {
      attributes: ["id", "username", "accountRole"],
    });

    if (!user) {
      return res.status(httpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.accountRole !== "admin") {
      return res.status(httpStatusCode.FORBIDDEN).json({
        success: false,
        message: "This action is restricted to admin accounts",
      });
    }

    req.approvalAdmin = user;

    next();
  } catch (error) {
    logger.error(error.message);
    console.error("Admin verification error:", error);

    return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to verify admin access",
    });
  }
};

module.exports = requireApprovalAdmin;
