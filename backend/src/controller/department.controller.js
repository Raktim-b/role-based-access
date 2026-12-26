const { Department } = require("../model");
const logger = require("../utils/logger");
const httpStatusCode = require("../utils/httpStatusCode");

class DepartmentController {
  // Create Department
  async create(req, res) {
    try {
      const { name } = req.body;
      const existingDepartment = await Department.findOne({
        where: { name },
      });

      if (existingDepartment) {
        logger.warn("Department already exists");

        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Department already exists",
        });
      }
      const department = await Department.create({ name });

      logger.info("Department created successfully");

      return res.status(httpStatusCode.CREATED).json({
        success: true,
        message: "Department created successfully",
        data: department,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to create department",
      });
    }
  }

  // Get All Departments
  async getAll(req, res) {
    try {
      const departments = await Department.findAll({
        order: [["name", "ASC"]],
      });

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Departments fetched successfully",
        data: departments,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch departments",
      });
    }
  }

  // Get Department By ID
  async getById(req, res) {
    try {
      const department = await Department.findByPk(req.params.id);

      if (!department) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "Department not found",
        });
      }

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Department fetched successfully",
        data: department,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch department",
      });
    }
  }

  // Update Department
  async update(req, res) {
    try {
      const { name } = req.body;

      const department = await Department.findByPk(req.params.id);

      if (!department) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "Department not found",
        });
      }

      await department.update({ name });

      logger.info("Department updated successfully");

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Department updated successfully",
        data: department,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to update department",
      });
    }
  }

  // Delete Department
  async delete(req, res) {
    try {
      const department = await Department.findByPk(req.params.id);

      if (!department) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "Department not found",
        });
      }

      await department.destroy();

      logger.info("Department deleted successfully");

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Department deleted successfully",
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to delete department",
      });
    }
  }
}

module.exports = new DepartmentController();
