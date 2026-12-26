const Department = require("./department.model");
const Role = require("./role.model");
const Menu = require("./menu.model");
const Permission = require("./permission.model");

// Menu self-referencing association
Menu.hasMany(Menu, {
  foreignKey: "parentId",
  as: "children",
  onDelete: "CASCADE",
});

Menu.belongsTo(Menu, {
  foreignKey: "parentId",
  as: "parent",
  onDelete: "CASCADE",
});

// Department association
Department.hasMany(Permission, {
  foreignKey: "departmentId",
  onDelete: "CASCADE",
});

Permission.belongsTo(Department, {
  foreignKey: "departmentId",
  onDelete: "CASCADE",
});

// Role association
Role.hasMany(Permission, {
  foreignKey: "roleId",
  onDelete: "CASCADE",
});

Permission.belongsTo(Role, {
  foreignKey: "roleId",
  onDelete: "CASCADE",
});

// Menu association
Menu.hasMany(Permission, {
  foreignKey: "menuId",
  onDelete: "CASCADE",
});

Permission.belongsTo(Menu, {
  foreignKey: "menuId",
  onDelete: "CASCADE",
});

module.exports = {
  Department,
  Role,
  Menu,
  Permission,
};
