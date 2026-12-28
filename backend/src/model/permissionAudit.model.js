const { DataTypes } = require("sequelize");
const sequelize = require("../config/dbCon");

const PermissionAudit = sequelize.define(
  "PermissionAudit",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    departmentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    departmentName: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    roleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    menuId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    username: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    oldValue: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
    },

    newValue: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
    },
  },
  {
    tableName: "permission_audits",
    timestamps: true,
    updatedAt: false,
    indexes: [
      {
        fields: ["menuId", "roleId", "departmentId", "id"],
      },
      {
        fields: ["menuId", "roleId", "id"],
      },
    ],
  },
);

module.exports = PermissionAudit;
