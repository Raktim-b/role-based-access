const express = require("express");
const menuUserRouter = express.Router();

const menuUserController = require("../controller/menuUser.controller");

menuUserRouter.post("/:menuId", menuUserController.create);
menuUserRouter.get("/:menuId", menuUserController.getAll);
menuUserRouter.put("/:menuId/:userId", menuUserController.update);
menuUserRouter.delete("/:menuId/:userId", menuUserController.delete);

menuUserRouter.get("/audit/latest", menuUserController.getLatestAudit);
menuUserRouter.get("/audit/history", menuUserController.getAllAudit);

module.exports = menuUserRouter;
