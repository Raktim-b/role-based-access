const { DataTypes } = require("sequelize");
const sequelize = require("../config/dbCon");

const MenuUser = sequelize.define(
  "MenuUser",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    menuId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "menus",
        key: "id",
      },
      onDelete: "CASCADE",
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    tableName: "menu_users",
    timestamps: true,
  },
);

module.exports = MenuUser;
