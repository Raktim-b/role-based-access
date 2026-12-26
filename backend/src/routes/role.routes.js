const express = require("express");
const roleRouter = express.Router();
const roleController = require("../controller/role.controller");

roleRouter.post("/", roleController.create);
roleRouter.get("/", roleController.getAll);
roleRouter.get("/:id", roleController.getById);
roleRouter.put("/:id", roleController.update);
roleRouter.delete("/:id", roleController.delete);

module.exports = roleRouter;
