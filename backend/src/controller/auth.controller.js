const jwt = require("jsonwebtoken");
const httpStatusCode = require("../utils/httpStatusCode");
const logger = require("../utils/logger");

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
};

// Refresh cookie is only sent to authentication endpoints
const refreshCookieOptions = {
  ...cookieOptions,
  path: "/api/v1/auth",
};

// Generate access token and set cookie
const setAccessToken = (res, username) => {
  const accessToken = jwt.sign(
    {
      username,
      role: "admin",
      type: "access",
    },
    process.env.JWT_SECRET,
    { expiresIn: "15m", algorithm: "HS256" },
  );

  res.cookie("adminToken", accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000,
  });
};

class AuthController {
  // Admin login
  login(req, res) {
    try {
      const { username, password } = req.body || {};

      const { ADMIN_USERNAME, ADMIN_PASSWORD, JWT_SECRET, JWT_REFRESH_SECRET } =
        process.env;

      if (
        !ADMIN_USERNAME ||
        !ADMIN_PASSWORD ||
        !JWT_SECRET ||
        !JWT_REFRESH_SECRET ||
        JWT_SECRET === JWT_REFRESH_SECRET
      ) {
        throw new Error("Invalid authentication configuration");
      }

      if (!username || !password) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Username and password are required",
        });
      }

      if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
        return res.status(httpStatusCode.UNAUTHORIZED).json({
          success: false,
          message: "Invalid username or password",
        });
      }

      // Generate refresh token
      const refreshToken = jwt.sign(
        {
          username,
          role: "admin",
          type: "refresh",
        },
        JWT_REFRESH_SECRET,
        { expiresIn: "1d", algorithm: "HS256" },
      );

      // Set access token cookie
      setAccessToken(res, username);

      // Set refresh token cookie
      res.cookie("adminRefreshToken", refreshToken, {
        ...refreshCookieOptions,
        maxAge: 24 * 60 * 60 * 1000,
      });

      logger.info("Admin logged in successfully");

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Login successful",
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to login",
      });
    }
  }

  // Generate new access token using refresh token
  refresh(req, res) {
    try {
      const refreshToken = req.cookies?.adminRefreshToken;

      if (!refreshToken) {
        return res.status(httpStatusCode.UNAUTHORIZED).json({
          success: false,
          message: "Please login again",
        });
      }

      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, {
        algorithms: ["HS256"],
      });

      if (
        decoded.type !== "refresh" ||
        decoded.role !== "admin" ||
        decoded.username !== process.env.ADMIN_USERNAME
      ) {
        return res.status(httpStatusCode.UNAUTHORIZED).json({
          success: false,
          message: "Invalid refresh token",
        });
      }

      // Generate new access token
      setAccessToken(res, decoded.username);

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Access token refreshed successfully",
      });
    } catch (error) {
      logger.warn(error.message);

      return res.status(httpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: "Session expired. Please login again",
      });
    }
  }

  // Check authentication status
  me(req, res) {
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Admin is authenticated",
    });
  }

  // Admin logout
  logout(req, res) {
    res.clearCookie("adminToken", cookieOptions);

    res.clearCookie("adminRefreshToken", refreshCookieOptions);

    logger.info("Admin logged out successfully");

    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Logout successful",
    });
  }
}

module.exports = new AuthController();
