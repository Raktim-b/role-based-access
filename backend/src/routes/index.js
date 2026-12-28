const express = require("express");
const deptRouter = require("./department.routes");
const roleRouter = require("./role.routes");
const menuRouter = require("./menu.routes");
const permissionRouter = require("./permission.routes");
const menuUserRouter = require("./menuUser.routes");
const authRouter = require("./auth.routes");
const { requireAdmin } = require("../middleware/auth.middleware");
const router = express.Router();
router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.use("/auth", authRouter);

// Protect all remaining routes
router.use(requireAdmin);
router.use("/department", deptRouter);
router.use("/role", roleRouter);
router.use("/menu", menuRouter);
router.use("/permission", permissionRouter);
router.use("/menu-user", menuUserRouter);

module.exports = router;
