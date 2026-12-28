const express = require("express");
// const { rateLimit } = require("express-rate-limit");

const authController = require("../controller/auth.controller");
const { requireAdmin } = require("../middleware/auth.middleware");
// const httpStatusCode = require("../utils/httpStatusCode");

const authRouter = express.Router();



// const loginLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   limit: 10,
//   skipSuccessfulRequests: true,
//   statusCode: httpStatusCode.TOO_MANY_REQUESTS,
// });

authRouter.post("/login", authController.login);

authRouter.post("/refresh", authController.refresh);

authRouter.get("/me", requireAdmin, authController.me);

authRouter.post("/logout", authController.logout);

module.exports = authRouter;
