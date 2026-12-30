const express = require("express");
const permissionController = require("../controller/permission.controller");

const permissionRouter = express.Router();

permissionRouter.put("/single", permissionController.assignPermission);

permissionRouter.get("/", permissionController.getPermissions);

permissionRouter.get("/audit", permissionController.getAuditHistory);
permissionRouter.get("/audit/latest", permissionController.getLatestAudit);
permissionRouter.patch("/done", permissionController.updateDoneStatus);

module.exports = permissionRouter;
