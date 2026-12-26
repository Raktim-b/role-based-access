import { useState } from "react";
import MenuRow from "./MenuRow";

const PermissionTable = ({
  menus,
  roles,
  getPermissionValue,
  disabled,
  onPermissionChange,
  onMenuAction,
  menuActionsDisabled,
}) => {
  const [collapsedMenus, setCollapsedMenus] = useState([]);

  const toggleMenu = (id) => {
    setCollapsedMenus((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const rows = [];

  for (const menu of menus) {
    rows.push({ menu, level: 0 });

    if (collapsedMenus.includes(menu.id)) continue;

    for (const subMenu of menu.children) {
      rows.push({ menu: subMenu, level: 1 });

      if (collapsedMenus.includes(subMenu.id)) continue;

      for (const child of subMenu.children) {
        rows.push({ menu: child, level: 2 });

        if (collapsedMenus.includes(child.id)) continue;

        for (const lastChild of child.children) {
          rows.push({ menu: lastChild, level: 3 });
        }
      }
    }
  }

  return (
    <div className="permission-table-wrapper">
      <table className="table table-bordered permission-table mb-0">
        <thead>
          <tr>
            <th>Submenu</th>

            {roles.map((role) => (
              <th key={role.id}>{role.name}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map(({ menu, level }) => (
            <MenuRow
              key={menu.id}
              menu={menu}
              level={level}
              roles={roles}
              getPermissionValue={getPermissionValue}
              disabled={disabled}
              onPermissionChange={onPermissionChange}
              collapsedMenus={collapsedMenus}
              toggleMenu={toggleMenu}
              onMenuAction={onMenuAction}
              menuActionsDisabled={menuActionsDisabled}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PermissionTable;
