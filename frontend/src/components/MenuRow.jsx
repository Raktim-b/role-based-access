import { ChevronDown, ChevronRight, Plus, Pencil, Trash2 } from "lucide-react";

const MenuRow = ({
  menu,
  level,
  roles,
  getPermissionValue,
  disabled,
  onPermissionChange,
  collapsedMenus,
  toggleMenu,
  onMenuAction,
  menuActionsDisabled,
}) => {
  const hasChildren = menu.children.length > 0;

  const isCollapsed = collapsedMenus.includes(menu.id);

  return (
    <tr
      className={
        level === 0 ? "parent-row" : level === 1 ? "group-row" : "menu-row"
      }
    >
      <td>
        <div
          className="d-flex align-items-center gap-2"
          style={{ paddingLeft: level * 18 }}
        >
          {hasChildren && (
            <button
              type="button"
              className="expand-btn"
              onClick={() => toggleMenu(menu.id)}
              aria-label={`${isCollapsed ? "Expand" : "Collapse"} ${menu.name}`}
              aria-expanded={!isCollapsed}
            >
              {isCollapsed ? (
                <ChevronRight size={14} />
              ) : (
                <ChevronDown size={14} />
              )}
            </button>
          )}

          <span>{menu.name}</span>

          <div className="menu-actions ms-auto">
            {level < 3 && (
              <button
                type="button"
                className="menu-action-btn"
                title="Add child menu"
                disabled={menuActionsDisabled}
                onClick={() => onMenuAction("add", menu)}
              >
                <Plus size={15} />
              </button>
            )}

            <button
              type="button"
              className="menu-action-btn"
              title="Edit menu"
              disabled={menuActionsDisabled}
              onClick={() => onMenuAction("edit", menu)}
            >
              <Pencil size={14} />
            </button>

            <button
              type="button"
              className="menu-action-btn delete-menu-btn"
              title="Delete menu"
              disabled={menuActionsDisabled}
              onClick={() => onMenuAction("delete", menu)}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </td>

      {roles.map((role) => {
        const value = getPermissionValue(menu.id, role.id);

        return (
          <td key={role.id}>
            <select
              className={`form-select form-select-sm ${
                value === "true"
                  ? "bg-success-subtle"
                  : value === "false"
                    ? "bg-danger-subtle"
                    : "bg-warning-subtle"
              }`}
              disabled={disabled}
              value={value}
              onChange={(e) =>
                onPermissionChange(menu.id, role.id, e.target.value === "true")
              }
              aria-label={`${menu.name} - ${role.name}`}
            >
              {value === "mixed" && (
                <option value="mixed" disabled>
                  Mixed
                </option>
              )}

              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
          </td>
        );
      })}
    </tr>
  );
};

export default MenuRow;
