const { Transaction, QueryTypes } = require("sequelize");
const sequelize = require("../config/dbCon");

const {
  Menu,
  Role,
  Department,
  Permission,
  PermissionAudit,
} = require("../model");

const logger = require("../utils/logger");
const httpStatusCode = require("../utils/httpStatusCode");

const isValidId = (value) =>
  (typeof value === "number" || typeof value === "string") &&
  Number.isInteger(Number(value)) &&
  Number(value) > 0 &&
  Number(value) <= 2147483647;

class PermissionController {
  // Assign or Update Permission
  async assignPermission(req, res) {
    try {
      const { departmentId, roleId, menuId, isAllowed } = req.body || {};

      if (
        ![departmentId, roleId, menuId].every(isValidId) ||
        typeof isAllowed !== "boolean"
      ) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Invalid permission details",
        });
      }

      const [menu, department, role] = await Promise.all([
        Menu.findByPk(menuId),
        Department.findByPk(departmentId),
        Role.findByPk(roleId),
      ]);

      if (!menu || !department || !role) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "Menu, department or role not found",
        });
      }

      const where = {
        departmentId,
        roleId,
        menuId,
      };

      const permission = await sequelize.transaction(
        {
          isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED,
        },
        async (transaction) => {
          await Permission.findOrCreate({
            where,
            defaults: { isAllowed: false },
            transaction,
          });

          const currentPermission = await Permission.findOne({
            where,
            transaction,
            lock: transaction.LOCK.UPDATE,
          });

          const oldValue = Boolean(currentPermission.isAllowed);

          // No change in permission
          if (oldValue === isAllowed) {
            return currentPermission;
          }

          // Update permission
          await currentPermission.update({ isAllowed }, { transaction });

          // Save audit history
          await PermissionAudit.create(
            {
              departmentId,
              departmentName: department.name,
              roleId,
              menuId,
              userId: req.admin.id,
              username: req.admin.username,
              oldValue,
              newValue: isAllowed,
            },
            { transaction },
          );

          return currentPermission;
        },
      );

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

      if (!isValidId(departmentId)) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Please select a valid department",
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

  // Get Permission Audit History
  async getAuditHistory(req, res) {
    try {
      const { departmentId, roleId, menuId, page = 1 } = req.query;

      if (
        !isValidId(menuId) ||
        !isValidId(roleId) ||
        (departmentId !== "all" && !isValidId(departmentId)) ||
        !isValidId(page) ||
        Number(page) > 100000
      ) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Invalid permission history filters",
        });
      }

      const where = {
        roleId,
        menuId,
      };

      if (departmentId !== "all") {
        where.departmentId = departmentId;
      }

      const limit = 25;

      const logs = await PermissionAudit.findAll({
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
        message: "Permission history fetched successfully",
        data: logs.slice(0, limit),
        hasMore: logs.length > limit,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch permission history",
      });
    }
  }
  async getLatestAudit(req, res) {
    try {
      const { departmentId } = req.query;

      if (departmentId !== "all" && !isValidId(departmentId)) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Please select a valid department",
        });
      }

      const filter =
        departmentId === "all" ? "" : "WHERE departmentId = :departmentId";

      const logs = await sequelize.query(
        `
      SELECT *
      FROM (
        SELECT *,
          ROW_NUMBER() OVER (
            PARTITION BY menuId, roleId
            ORDER BY createdAt DESC, id DESC
          ) AS rowNum
        FROM permission_audits
        ${filter}
      ) latest
      WHERE rowNum = 1
      ORDER BY createdAt DESC, id DESC
      `,
        {
          replacements: departmentId === "all" ? {} : { departmentId },

          type: QueryTypes.SELECT,
        },
      );

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Latest permission history fetched successfully",
        data: logs.map((log) => ({
          ...log,
          oldValue: Boolean(Number(log.oldValue)),
          newValue: Boolean(Number(log.newValue)),
        })),
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch latest permission history",
      });
    }
  }
}

module.exports = new PermissionController();
