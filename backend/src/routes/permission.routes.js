const express = require("express");
const permissionController = require("../controller/permission.controller");
const requireApprovalAdmin = require("../middleware/requireApprovalAdmin");

const permissionRouter = express.Router();

permissionRouter.put(
  "/single",
  requireApprovalAdmin,
  permissionController.assignPermission,
);

permissionRouter.get("/", permissionController.getPermissions);

permissionRouter.get("/audit", permissionController.getAuditHistory);
permissionRouter.get("/audit/latest", permissionController.getLatestAudit);
permissionRouter.patch("/done", permissionController.updateDoneStatus);
permissionRouter.patch(
  "/approve",
  requireApprovalAdmin,
  permissionController.approvePermission,
);
module.exports = permissionRouter;
