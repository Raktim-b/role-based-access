const express = require("express");
// const { rateLimit } = require("express-rate-limit");
const authController = require("../controller/auth.controller");
const { requireAdmin } = require("../middleware/auth.middleware");
const validate = require("../middleware/validation.middleware");

const { loginSchema } = require("../validation/auth.validation");

const authRouter = express.Router();

// const authLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   max: 10,
// });

// Register
// authRouter.post(
//   "/register",
//   //   authLimiter,
//   validate(registerSchema),
//   authController.register,
// );
authRouter.post("/admin/register", authController.registerAdmin);
// Login
authRouter.post(
  "/login",
  //   authLimiter,
  validate(loginSchema),
  authController.login,
);
// Get all users
authRouter.get("/users", requireAdmin, authController.getUsers);
// Refresh token
authRouter.post("/refresh", authController.refresh);

// Check authentication
authRouter.get("/me", requireAdmin, authController.me);

// Logout
authRouter.post("/logout", authController.logout);

module.exports = authRouter;
