const { DataTypes } = require("sequelize");
const sequelize = require("../config/dbCon");

const MenuUserAudit = sequelize.define(
  "MenuUserAudit",
  {
    menuId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    menuUserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    action: {
      type: DataTypes.ENUM("ADD", "EDIT", "DELETE"),
      allowNull: false,
    },

    oldName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    newName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    actorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    actorName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
  },
  {
    tableName: "menu_user_audits",
    timestamps: true,
    updatedAt: false,

    indexes: [
      {
        fields: ["menuId", "createdAt", "id"],
      },
    ],
  },
);

module.exports = MenuUserAudit;
