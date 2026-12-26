const express = require("express");
const permissionRouter = express.Router();
const permissionController = require("../controller/permission.controller");


permissionRouter.put("/single", permissionController.assignPermission);
permissionRouter.get("/", permissionController.getPermissions);

module.exports = permissionRouter;
