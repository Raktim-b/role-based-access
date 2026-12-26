const express = require("express");
const deptRouter = require("./department.routes");
const roleRouter = require("./role.routes");
const menuRouter = require("./menu.routes");
const permissionRouter = require("./permission.routes");
const router = express.Router();

router.use("/department", deptRouter);
router.use("/role", roleRouter);
router.use("/menu", menuRouter);
router.use("/permission", permissionRouter);

module.exports = router;
