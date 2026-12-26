const express = require("express");
const menuController = require("../controller/menu.controller");
const menuRouter = express.Router();

menuRouter.post("/", menuController.create);
menuRouter.get("/", menuController.getAll);
menuRouter.get("/main", menuController.getMainMenus);
menuRouter.get("/tree", menuController.getMenuTree);
menuRouter.get("/:id", menuController.getById);
menuRouter.put("/:id", menuController.update);
menuRouter.delete("/:id", menuController.delete);

module.exports = menuRouter;
