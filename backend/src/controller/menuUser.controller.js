const { Menu, MenuUser } = require("../model");
const logger = require("../utils/logger");
const httpStatusCode = require("../utils/httpStatusCode");

class MenuUserController {
  // Add user to menu
  async create(req, res) {
    try {
      const { menuId } = req.params;
      const { name } = req.body;

      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 255
      ) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Enter a valid user name",
        });
      }

      const menu = await Menu.findByPk(menuId);

      if (!menu) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "Menu not found",
        });
      }

      const user = await MenuUser.create({
        menuId,
        name: name.trim(),
      });

      logger.info("User added to menu successfully");

      return res.status(httpStatusCode.CREATED).json({
        success: true,
        message: "User added successfully",
        data: user,
      });
    } catch (error) {
      logger.error(`Failed to add user: ${error.message}`);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to add user",
      });
    }
  }

  // Get users by menu
  async getAll(req, res) {
    try {
      const { menuId } = req.params;

      const users = await MenuUser.findAll({
        where: { menuId },
        order: [["name", "ASC"]],
      });

      logger.info("Menu users fetched successfully");

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Users fetched successfully",
        data: users,
      });
    } catch (error) {
      logger.error(`Failed to fetch users: ${error.message}`);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch users",
      });
    }
  }

  // Edit user assigned to menu
  async update(req, res) {
    try {
      const { menuId, userId } = req.params;
      const { name } = req.body;

      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 255
      ) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Enter a valid user name",
        });
      }

      const user = await MenuUser.findOne({
        where: { id: userId, menuId },
      });

      if (!user) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "User not found",
        });
      }

      await user.update({
        name: name.trim(),
      });

      logger.info("Menu user updated successfully");

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "User updated successfully",
        data: user,
      });
    } catch (error) {
      logger.error(`Failed to update user: ${error.message}`);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to update user",
      });
    }
  }

  // Delete user assigned to menu
  async delete(req, res) {
    try {
      const { menuId, userId } = req.params;

      const user = await MenuUser.findOne({
        where: { id: userId, menuId },
      });

      if (!user) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "User not found",
        });
      }

      await user.destroy();

      logger.info("Menu user deleted successfully");

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "User deleted successfully",
      });
    } catch (error) {
      logger.error(`Failed to delete user: ${error.message}`);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to delete user",
      });
    }
  }
}

module.exports = new MenuUserController();
