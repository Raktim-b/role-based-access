const express = require("express");
const departmentController = require("../controller/department.controller");
const deptRouter = express.Router();


deptRouter.post("/", departmentController.create);
deptRouter.get("/", departmentController.getAll);
deptRouter.get("/:id", departmentController.getById);
deptRouter.put("/:id", departmentController.update);
deptRouter.delete("/:id", departmentController.delete);

module.exports = deptRouter;
