const express = require("express");
const menuUserRouter = express.Router();

const menuUserController = require("../controller/menuUser.controller");

menuUserRouter.post("/:menuId", menuUserController.create);
menuUserRouter.get("/:menuId", menuUserController.getAll);

module.exports = menuUserRouter;
