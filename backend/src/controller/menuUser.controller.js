const { Menu } = require("../model");
const MenuUser = require("../model/menuUser.model");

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
        return res.status(400).json({
          success: false,
          message: "Enter a valid user name",
        });
      }

      const menu = await Menu.findByPk(menuId);

      if (!menu) {
        return res.status(404).json({
          success: false,
          message: "Menu not found",
        });
      }

      const user = await MenuUser.create({
        menuId,
        name: name.trim(),
      });

      return res.status(201).json({
        success: true,
        message: "User added successfully",
        data: user,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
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

      return res.status(200).json({
        success: true,
        message: "Users fetched successfully",
        data: users,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch users",
      });
    }
  }
}

module.exports = new MenuUserController();
