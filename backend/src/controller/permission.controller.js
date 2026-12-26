const { Menu, Permission } = require("../model");
const logger = require("../utils/logger");
const httpStatusCode = require("../utils/httpStatusCode");

class PermissionController {
  // Assign or Update Permission
  async assignPermission(req, res) {
    try {
      const { departmentId, roleId, menuId, isAllowed } = req.body;

      const menu = await Menu.findByPk(menuId);

      if (!menu) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "Menu not found",
        });
      }

      if (typeof isAllowed !== "boolean") {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Permission must be true or false",
        });
      }

      let permission = await Permission.findOne({
        where: {
          departmentId,
          roleId,
          menuId,
        },
      });

      if (permission) {
        await permission.update({ isAllowed });
      } else {
        permission = await Permission.create({
          departmentId,
          roleId,
          menuId,
          isAllowed,
        });
      }

      logger.info("Permission saved successfully");

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Permission saved successfully",
        data: permission,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to save permission",
      });
    }
  }

  // Get Department-wise Permissions
  async getPermissions(req, res) {
    try {
      const { departmentId } = req.query;

      if (!departmentId) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Please select a department",
        });
      }

      const permissions = await Permission.findAll({
        where: { departmentId },
      });

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Permissions fetched successfully",
        data: permissions,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch permissions",
      });
    }
  }
}

module.exports = new PermissionController();
