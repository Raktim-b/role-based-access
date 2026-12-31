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
          await currentPermission.update(
            {
              isAllowed,
              isDone: false,
              isApproved: false,
              approvedBy: null,
              approvedAt: null,
              revision: currentPermission.revision + 1,
            },
            { transaction },
          );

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
  // Get latest permission changes user-wise
  async getLatestAudit(req, res) {
    try {
      const { departmentId, actorId } = req.query;

      if (
        (departmentId !== "all" && !isValidId(departmentId)) ||
        (actorId !== undefined && !isValidId(actorId))
      ) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Invalid audit filters",
        });
      }

      const conditions = [];
      const replacements = {};

      // Department filter
      if (departmentId !== "all") {
        conditions.push("departmentId = :departmentId");
        replacements.departmentId = departmentId;
      }

      // Registered user filter
      if (actorId !== undefined) {
        conditions.push("userId = :actorId");
        replacements.actorId = actorId;
      }

      const filter = conditions.length
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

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
          replacements,
          type: QueryTypes.SELECT,
        },
      );

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Latest permission history fetched successfully",
        data: logs.map(({ rowNum, ...log }) => ({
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
  } // Update permission implementation status
  async updateDoneStatus(req, res) {
    try {
      const { departmentId, roleId, menuId, isDone, revision } = req.body || {};

      if (
        ![departmentId, roleId, menuId].every(isValidId) ||
        typeof isDone !== "boolean" ||
        !Number.isInteger(revision) ||
        revision < 0
      ) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Invalid permission status details",
        });
      }

      const result = await sequelize.transaction(async (transaction) => {
        const permission = await Permission.findOne({
          where: {
            departmentId,
            roleId,
            menuId,
          },
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (!permission) {
          return {
            notFound: true,
          };
        }

        // Prevent completing an outdated permission
        if (permission.revision !== revision) {
          return {
            conflict: true,
            permission,
          };
        }

        if (Boolean(permission.isDone) !== isDone) {
          await permission.update(
            {
              isDone,
              isApproved: false,
              approvedBy: null,
              approvedAt: null,
            },
            { transaction },
          );
        }

        return { permission };
      });

      if (result.notFound) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "Permission not found",
        });
      }

      if (result.conflict) {
        return res.status(httpStatusCode.CONFLICT).json({
          success: false,
          message:
            "Permission has changed. Review the latest permission before marking it as done.",
          data: result.permission,
        });
      }

      logger.info(
        isDone ? "Permission marked as done" : "Permission marked as pending",
      );

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: isDone
          ? "Permission marked as done"
          : "Permission marked as pending",
        data: result.permission,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to update permission implementation status",
      });
    }
  } // Approve completed permission
  async approvePermission(req, res) {
    try {
      const { departmentId, roleId, menuId, revision } = req.body || {};

      // Validate request
      if (
        !isValidId(departmentId) ||
        !isValidId(roleId) ||
        !isValidId(menuId) ||
        !Number.isInteger(revision) ||
        revision < 0
      ) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Invalid permission details",
        });
      }

      const result = await sequelize.transaction(async (transaction) => {
        // Find permission and lock the row
        const permission = await Permission.findOne({
          where: {
            departmentId,
            roleId,
            menuId,
          },
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (!permission) {
          return {
            status: httpStatusCode.NOT_FOUND,
            success: false,
            message: "Permission not found",
          };
        }

        // Check whether permission has changed
        if (Number(permission.revision) !== revision) {
          return {
            status: httpStatusCode.CONFLICT,
            success: false,
            message: "Permission has changed. Please refresh and retry",
            data: permission,
          };
        }

        // Permission must be implemented first
        if (!permission.isDone) {
          return {
            status: httpStatusCode.CONFLICT,
            success: false,
            message: "Permission must be marked as done before approval",
            data: permission,
          };
        }

        // Check existing approval
        if (permission.isApproved) {
          return {
            status: httpStatusCode.OK,
            success: true,
            message: "Permission already approved",
            data: permission,
          };
        }

        // Approve permission
        await permission.update(
          {
            isApproved: true,
            approvedBy: req.approvalAdmin.id,
            approvedAt: new Date(),
          },
          { transaction },
        );

        return {
          status: httpStatusCode.OK,
          success: true,
          message: "Permission approved successfully",
          data: permission,
        };
      });

      if (result.success) {
        logger.info(result.message);
      }

      return res.status(result.status).json({
        success: result.success,
        message: result.message,
        ...(result.data && { data: result.data }),
      });
    } catch (error) {
      logger.error(`Failed to approve permission: ${error.message}`);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to approve permission",
      });
    }
  }
}

module.exports = new PermissionController();
