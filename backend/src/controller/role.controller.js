const logger = require("../utils/logger");
const httpStatusCode = require("../utils/httpStatusCode");
const { Role } = require("../model");

class RoleController {
  // Create Role
  async create(req, res) {
    try {
      const { name } = req.body;

      const existingRole = await Role.findOne({
        where: { name },
      });

      if (existingRole) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Role already exists",
        });
      }

      const role = await Role.create({ name });

      logger.info("Role created successfully");

      return res.status(httpStatusCode.CREATED).json({
        success: true,
        message: "Role created successfully",
        data: role,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to create role",
      });
    }
  }

  // Get All Roles
  async getAll(req, res) {
    try {
      const roles = await Role.findAll({
        order: [["name", "ASC"]],
      });

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Roles fetched successfully",
        data: roles,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch roles",
      });
    }
  }

  // Get Role By ID
  async getById(req, res) {
    try {
      const role = await Role.findByPk(req.params.id);

      if (!role) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "Role not found",
        });
      }

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Role fetched successfully",
        data: role,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch role",
      });
    }
  }

  // Update Role
  async update(req, res) {
    try {
      const { name } = req.body;

      const role = await Role.findByPk(req.params.id);

      if (!role) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "Role not found",
        });
      }

      const existingRole = await Role.findOne({
        where: { name },
      });

      if (existingRole && existingRole.id !== role.id) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Role already exists",
        });
      }

      await role.update({ name });

      logger.info("Role updated successfully");

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Role updated successfully",
        data: role,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to update role",
      });
    }
  }

  // Delete Role
  async delete(req, res) {
    try {
      const role = await Role.findByPk(req.params.id);

      if (!role) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "Role not found",
        });
      }

      await role.destroy();

      logger.info("Role deleted successfully");

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Role deleted successfully",
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to delete role",
      });
    }
  }
}

module.exports = new RoleController();
