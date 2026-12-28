const { Menu } = require("../model");
const MenuUser = require("../model/menuUser.model");
const logger = require("../utils/logger");
const httpStatusCode = require("../utils/httpStatusCode");
const buildMenuTree = require("../utils/menuTree");

class MenuController {
  // Create Menu
  async create(req, res) {
    try {
      const {
        name,
        parentId = null,
        sortOrder = 0,
        isPermissionTarget = true,
      } = req.body;

      if (parentId !== null) {
        const parent = await Menu.findByPk(parentId);

        if (!parent) {
          return res.status(httpStatusCode.NOT_FOUND).json({
            success: false,
            message: "Parent menu not found",
          });
        }
      }

      const existingMenu = await Menu.findOne({
        where: { name, parentId },
      });

      if (existingMenu) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Menu already exists under this parent",
        });
      }

      const menu = await Menu.create({
        name,
        parentId,
        sortOrder,
        isPermissionTarget,
      });

      logger.info("Menu created successfully");

      return res.status(httpStatusCode.CREATED).json({
        success: true,
        message: "Menu created successfully",
        data: menu,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to create menu",
      });
    }
  }

  // Get All Menus
  async getAll(req, res) {
    try {
      const menus = await Menu.findAll({
        order: [
          ["sortOrder", "ASC"],
          ["id", "ASC"],
        ],
      });

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Menus fetched successfully",
        data: menus,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch menus",
      });
    }
  }

  // Get Menu Hierarchy
  // Get Menu Hierarchy
  async getMenuTree(req, res) {
    try {
      const { menuId } = req.query;

      const menus = await Menu.findAll({
        raw: true,
        order: [
          ["sortOrder", "ASC"],
          ["id", "ASC"],
        ],
      });

      // Get menus that have assigned users
      const assignedMenus = await MenuUser.findAll({
        attributes: ["menuId"],
        group: ["menuId"],
        raw: true,
      });

      const userMenuIds = new Set(
        assignedMenus.map((item) => String(item.menuId)),
      );

      // Add hasUsers property to each menu
      const menusWithUsers = menus.map((menu) => ({
        ...menu,
        hasUsers: userMenuIds.has(String(menu.id)),
      }));

      const menuTree = buildMenuTree(menusWithUsers);

      const data = menuId
        ? menuTree.filter((menu) => menu.id === Number(menuId))
        : menuTree;

      if (menuId && !data.length) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "Main menu not found",
        });
      }

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Menu hierarchy fetched successfully",
        data,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch menu hierarchy",
      });
    }
  }

  // Get Main Menus
  async getMainMenus(req, res) {
    try {
      const menus = await Menu.findAll({
        where: {
          parentId: null,
        },
        order: [
          ["sortOrder", "ASC"],
          ["id", "ASC"],
        ],
      });

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Main menus fetched successfully",
        data: menus,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch main menus",
      });
    }
  }

  // Get Menu By ID
  async getById(req, res) {
    try {
      const menu = await Menu.findByPk(req.params.id);

      if (!menu) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "Menu not found",
        });
      }

      return res.status(httpStatusCode.OK).json({
        success: true,
        data: menu,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to fetch menu",
      });
    }
  }

  // Update Menu
  async update(req, res) {
    try {
      const menu = await Menu.findByPk(req.params.id);

      if (!menu) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "Menu not found",
        });
      }

      const {
        name = menu.name,
        sortOrder = menu.sortOrder,
        isPermissionTarget = menu.isPermissionTarget,
      } = req.body;

      const existingMenu = await Menu.findOne({
        where: {
          name,
          parentId: menu.parentId,
        },
      });

      if (existingMenu && existingMenu.id !== menu.id) {
        return res.status(httpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Menu already exists under this parent",
        });
      }

      await menu.update({
        name,
        sortOrder,
        isPermissionTarget,
      });

      logger.info("Menu updated successfully");

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Menu updated successfully",
        data: menu,
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to update menu",
      });
    }
  }

  // Delete Menu
  async delete(req, res) {
    try {
      const menu = await Menu.findByPk(req.params.id);

      if (!menu) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "Menu not found",
        });
      }

      await menu.destroy();

      logger.info("Menu deleted successfully");

      return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Menu deleted successfully",
      });
    } catch (error) {
      logger.error(error.message);

      return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Failed to delete menu",
      });
    }
  }
}

module.exports = new MenuController();
