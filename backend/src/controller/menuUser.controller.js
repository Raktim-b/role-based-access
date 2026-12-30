const { Transaction, QueryTypes } = require("sequelize");
const sequelize = require("../config/dbCon");

const { Menu, MenuUser, MenuUserAudit } = require("../model");

const logger = require("../utils/logger");
const httpStatusCode = require("../utils/httpStatusCode");

const isValidId = (value) =>
  (typeof value === "number" || typeof value === "string") &&
  Number.isInteger(Number(value)) &&
  Number(value) > 0 &&
  Number(value) <= 2147483647;

class MenuUserController {
  // Add user to menu
  async create(req, res) {
    try {
      const { menuId } = req.params;
      const { name } = req.body || {};

      if (!isValidId(menuId)) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Invalid menu ID",
        });
      }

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

      const user = await sequelize.transaction(
        {
          isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED,
        },
        async (transaction) => {
          // Create user
          const createdUser = await MenuUser.create(
            {
              menuId,
              name: name.trim(),
            },
            { transaction },
          );

          // Save audit history
          await MenuUserAudit.create(
            {
              menuId,
              menuUserId: createdUser.id,
              action: "ADD",
              oldName: null,
              newName: createdUser.name,
              actorId: req.admin.id,
              actorName: req.admin.username,
            },
            { transaction },
          );

          return createdUser;
        },
      );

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

      if (!isValidId(menuId)) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Invalid menu ID",
        });
      }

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
      const { name } = req.body || {};

      if (![menuId, userId].every(isValidId)) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Invalid menu or user ID",
        });
      }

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

      const user = await sequelize.transaction(
        {
          isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED,
        },
        async (transaction) => {
          const currentUser = await MenuUser.findOne({
            where: {
              id: userId,
              menuId,
            },
            transaction,
            lock: transaction.LOCK.UPDATE,
          });

          if (!currentUser) {
            return null;
          }

          const oldName = currentUser.name;
          const newName = name.trim();

          // No change in user name
          if (oldName === newName) {
            return currentUser;
          }

          // Update user
          await currentUser.update(
            {
              name: newName,
            },
            { transaction },
          );

          // Save audit history
          await MenuUserAudit.create(
            {
              menuId,
              menuUserId: currentUser.id,
              action: "EDIT",
              oldName,
              newName,
              actorId: req.admin.id,
              actorName: req.admin.username,
            },
            { transaction },
          );

          return currentUser;
        },
      );

      if (!user) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "User not found",
        });
      }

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

      if (![menuId, userId].every(isValidId)) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Invalid menu or user ID",
        });
      }

      const deleted = await sequelize.transaction(
        {
          isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED,
        },
        async (transaction) => {
          const user = await MenuUser.findOne({
            where: {
              id: userId,
              menuId,
            },
            transaction,
            lock: transaction.LOCK.UPDATE,
          });

          if (!user) {
            return false;
          }

          // Save audit history
          await MenuUserAudit.create(
            {
              menuId,
              menuUserId: user.id,
              action: "DELETE",
              oldName: user.name,
              newName: null,
              actorId: req.admin.id,
              actorName: req.admin.username,
            },
            { transaction },
          );

          // Delete user
          await user.destroy({ transaction });

          return true;
        },
      );

      if (!deleted) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "User not found",
        });
      }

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
  // Get all menu user audit history
  async getAllAudit(req, res) {
    try {
      const { menuId, page = 1 } = req.query;

      if (
        (menuId !== undefined && !isValidId(menuId)) ||
        !isValidId(page) ||
        Number(page) > 100000
      ) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Invalid user history filters",
        });
      }

      const where = {};

      if (menuId !== undefined) {
        where.menuId = menuId;
      }

      const limit = 25;

      const logs = await MenuUserAudit.findAll({
        where,
        order: [
          ["createdAt", "DESC"],
          ["id", "DESC"],
        ],
        limit: limit + 1,
        offset: (Number(page) - 1) * limit,
      });

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Menu user audit history fetched successfully",
        data: logs.slice(0, limit),
        hasMore: logs.length > limit,
      });
    } catch (error) {
      logger.error(`Failed to fetch user history: ${error.message}`);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch menu user history",
      });
    }
  }
  // Get latest menu user audit
  // Get latest menu-user changes user-wise
  async getLatestAudit(req, res) {
    try {
      const { actorId } = req.query;

      if (actorId !== undefined && !isValidId(actorId)) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Invalid user filter",
        });
      }

      const filter = actorId !== undefined ? "WHERE actorId = :actorId" : "";

      const logs = await sequelize.query(
        `
      SELECT *
      FROM (
        SELECT *,
          ROW_NUMBER() OVER (
            PARTITION BY menuId
            ORDER BY createdAt DESC, id DESC
          ) AS rowNum
        FROM menu_user_audits
        ${filter}
      ) latest
      WHERE rowNum = 1
      ORDER BY createdAt DESC, id DESC
      `,
        {
          replacements: actorId !== undefined ? { actorId } : {},
          type: QueryTypes.SELECT,
        },
      );

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Latest menu user history fetched successfully",
        data: logs.map(({ rowNum, ...log }) => log),
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch latest menu user history",
      });
    }
  }
}

module.exports = new MenuUserController();
