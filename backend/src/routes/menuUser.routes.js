const express = require("express");
const menuUserRouter = express.Router();

const menuUserController = require("../controller/menuUser.controller");

menuUserRouter.post("/:menuId", menuUserController.create);
menuUserRouter.get("/:menuId", menuUserController.getAll);
menuUserRouter.put("/:menuId/:userId", menuUserController.update);
menuUserRouter.delete("/:menuId/:userId", menuUserController.delete);

module.exports = menuUserRouter;
