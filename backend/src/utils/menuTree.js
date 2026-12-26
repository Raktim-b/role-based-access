const buildMenuTree = (menus) => {
  const menuList = menus.map((menu) => ({
    ...menu,
    children: [],
  }));

  menuList.forEach((menu) => {
    menu.children = menuList.filter((item) => item.parentId === menu.id);
  });

  return menuList.filter((menu) => menu.parentId === null);
};

module.exports = buildMenuTree;
