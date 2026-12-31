const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../model/user.model");
const httpStatusCode = require("../utils/httpStatusCode");
const logger = require("../utils/logger");

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
};

const refreshCookieOptions = {
  ...cookieOptions,
  path: "/api/v1/auth",
};

// Generate access token
const setAccessToken = (res, user) => {
  const accessToken = jwt.sign(
    {
      id: user.id,
      username: user.username,
      type: "access",
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "15m",
      algorithm: "HS256",
    },
  );

  res.cookie("adminToken", accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000,
  });
};

class AuthController {
  // Admin Register

  async registerAdmin(req, res) {
    try {
      const username = process.env.ADMIN_USERNAME?.trim();
      const password = process.env.ADMIN_PASSWORD;

      // Validate credentials
      if (!username || !password) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Admin credentials are missing",
        });
      }

      // Check if admin already exists
      // const existingAdmin = await User.findOne({
      //   where: { accountRole: "admin" },
      // });

      // if (existingAdmin) {
      //   return res.status(httpStatusCode.BAD_REQUEST).json({
      //     success: false,
      //     message: "Admin already registered",
      //   });
      // }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Register admin if username is available
      const [admin, created] = await User.findOrCreate({
        where: { username },
        defaults: {
          password: hashedPassword,
          accountRole: "admin",
        },
      });

      if (!created) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Username already exists",
        });
      }

      logger.info("Admin registered successfully");

      return res.status(httpStatusCode.CREATED).json({
        success: true,
        message: "Admin registered successfully",
        data: {
          id: admin.id,
          username: admin.username,
          accountRole: admin.accountRole,
        },
      });
    } catch (error) {
      logger.error(`Admin registration failed: ${error.name}`);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to register admin",
      });
    }
  }
  // Register user
  async register(req, res) {
    try {
      const { username, password } = req.body;

      const existingUser = await User.findOne({
        where: { username },
      });

      if (existingUser) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Username already exists",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      const user = await User.create({
        username,
        password: hashedPassword,
        accountRole: "user",
      });

      logger.info("User registered successfully");

      return res.status(httpStatusCode.CREATED).json({
        success: true,
        message: "Registration successful",
        data: {
          id: user.id,
          username: user.username,
        },
      });
    } catch (error) {
      logger.error(error.message);

      if (error.name === "SequelizeUniqueConstraintError") {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Username already exists",
        });
      }

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Registration failed",
      });
    }
  }
  async getUsers(req, res) {
    try {
      const users = await User.findAll({
        attributes: ["id", "username", "accountRole"],
        order: [["username", "ASC"]],
      });

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Registered users fetched successfully",
        data: users,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch registered users",
      });
    }
  }

  // User login
  async login(req, res) {
    try {
      const { username, password } = req.body;

      if (
        !process.env.JWT_SECRET ||
        !process.env.JWT_REFRESH_SECRET ||
        process.env.JWT_SECRET === process.env.JWT_REFRESH_SECRET
      ) {
        throw new Error("Invalid authentication configuration");
      }

      const user = await User.findOne({
        where: { username },
      });

      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(httpStatusCode.UNAUTHORIZED).json({
          success: false,
          message: "Invalid username or password",
        });
      }

      // Generate refresh token
      const refreshToken = jwt.sign(
        {
          id: user.id,
          username: user.username,
          type: "refresh",
        },
        process.env.JWT_REFRESH_SECRET,
        {
          expiresIn: "1d",
          algorithm: "HS256",
        },
      );

      // Set access token cookie
      setAccessToken(res, user);

      // Set refresh token cookie
      res.cookie("adminRefreshToken", refreshToken, {
        ...refreshCookieOptions,
        maxAge: 24 * 60 * 60 * 1000,
      });

      logger.info("User logged in successfully");

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Login successful",
        data: {
          id: user.id,
          username: user.username,
          accountRole: user.accountRole,
        },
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
  async refresh(req, res) {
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

      if (decoded.type !== "refresh" || !Number.isInteger(decoded.id)) {
        return res.status(httpStatusCode.UNAUTHORIZED).json({
          success: false,
          message: "Invalid refresh token",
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

      // Generate new access token
      setAccessToken(res, user);

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Access token refreshed successfully",
      });
    } catch (error) {
      logger.warn(error.message);

      if (error instanceof jwt.JsonWebTokenError) {
        return res.status(httpStatusCode.UNAUTHORIZED).json({
          success: false,
          message: "Session expired. Please login again",
        });
      }

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to refresh access token",
      });
    }
  }

  // Check authentication status
  // Get current authenticated user
  async me(req, res) {
    try {
      const user = await User.findByPk(req.admin.id, {
        attributes: ["id", "username", "accountRole"],
      });

      if (!user) {
        return res.status(httpStatusCode.UNAUTHORIZED).json({
          success: false,
          message: "User not found",
        });
      }

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Authenticated user fetched successfully",
        data: user,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch authenticated user",
      });
    }
  }

  // User logout
  logout(req, res) {
    res.clearCookie("adminToken", cookieOptions);

    res.clearCookie("adminRefreshToken", refreshCookieOptions);

    logger.info("User logged out successfully");

    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Logout successful",
    });
  }
}

module.exports = new AuthController();
