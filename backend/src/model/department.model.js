const { DataTypes } = require("sequelize");
const sequelize = require("../config/dbCon");

const Department = sequelize.define(
  "Department",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: "departments",
    timestamps: true,
  },
);

module.exports = Department;
