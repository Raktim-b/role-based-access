import { memo } from "react";

import {
  ChevronDown,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  UserPlus,
  Users,
  History,
} from "lucide-react";
import LatestChangeIndicator from "./LatestChangeIndicator";
import MenuUserAuditIndicator from "./MenuUserAuditIndicator";

const MenuRow = ({
  menu,
  level,
  roles,
  isCollapsed,
  disabled,
  busy,
  hasChanges,
  toggleMenu,
  onPermissionChange,
  onMenuAction,
  getPermissionValue,
  openUserModal,
  onAudit,
  latestAuditMap,
  latestUserAuditMap,
  onUserAudit,
}) => {
  const hasChildren = menu.children?.length > 0;

  const actionsDisabled = !!busy || hasChanges;

  const rowClass =
    level === 0 ? "parent-row" : level === 1 ? "group-row" : "menu-row";
  const latestUserAudit = latestUserAuditMap?.get(String(menu.id));
  return (
    <tr className={rowClass}>
      {/* Menu column */}
      <td>
        <div className="d-flex align-items-center justify-content-between gap-2">
          {/* Menu name */}
          <div
            className="d-flex align-items-center gap-2 menu-label-wrapper"
            style={{ paddingLeft: level * 18 }}
          >
            {hasChildren && (
              <button
                type="button"
                className="expand-btn"
                onClick={() => toggleMenu(menu.id)}
                aria-expanded={!isCollapsed}
                aria-label={`Toggle ${menu.name}`}
              >
                {isCollapsed ? (
                  <ChevronRight size={14} />
                ) : (
                  <ChevronDown size={14} />
                )}
              </button>
            )}

            <span className="menu-name" title={menu.name}>
              {menu.name}
            </span>
          </div>

          {/* Menu actions */}
          <div className="d-flex align-items-center gap-1 flex-shrink-0">
            {/* Add user */}
            <button
              type="button"
              className="menu-user-action"
              title="Add user"
              aria-label={`Add user to ${menu.name}`}
              onClick={() => openUserModal(menu, "add")}
              disabled={!!busy}
            >
              <UserPlus size={15} />
            </button>

            {/* View users with audit ring */}
            {(menu.hasUsers || latestUserAudit) && (
              <MenuUserAuditIndicator
                log={latestUserAudit}
                menuName={menu.name}
                onClick={() => openUserModal(menu, "list")}
              />
            )}

            {/* Complete user audit history */}
            <button
              type="button"
              className="menu-user-action"
              title="View user assignment history"
              aria-label={`View user history of ${menu.name}`}
              onClick={() => onUserAudit(menu)}
            >
              <History size={15} />
            </button>

            {/* Add child menu */}
            <button
              type="button"
              className="menu-user-action"
              title="Add child menu"
              onClick={() => onMenuAction("add", menu)}
              disabled={actionsDisabled}
            >
              <Plus size={14} />
            </button>

            {/* Edit menu */}
            <button
              type="button"
              className="menu-user-action"
              title="Edit menu"
              onClick={() => onMenuAction("edit", menu)}
              disabled={actionsDisabled}
            >
              <Pencil size={14} />
            </button>

            {/* Delete menu */}
            <button
              type="button"
              className="menu-user-action text-danger"
              title="Delete menu"
              onClick={() => onMenuAction("delete", menu)}
              disabled={actionsDisabled}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </td>

      {/* Role permission columns */}
      {roles.map((role) => {
        const value = getPermissionValue(menu.id, role.id);

        const bgClass =
          value === "true"
            ? "bg-success-subtle"
            : value === "false"
              ? "bg-danger-subtle"
              : "bg-warning-subtle";
        const latestChange = latestAuditMap?.get(`${menu.id}-${role.id}`);
        return (
          <td key={role.id}>
            <div className="permission-cell">
              <select
                className={`form-select form-select-sm permission-select-${value}`}
                disabled={disabled}
                value={value}
                onChange={(e) =>
                  onPermissionChange(
                    menu.id,
                    role.id,
                    e.target.value === "true",
                  )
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

              {/* Latest change indicator */}
              {latestChange && <LatestChangeIndicator log={latestChange} />}

              {/* Complete permission history */}
              <button
                type="button"
                className="permission-history-btn"
                title="View permission history"
                aria-label={`View history for ${menu.name} - ${role.name}`}
                onClick={() => onAudit({ menu, role })}
              >
                <History size={15} />
              </button>
            </div>
          </td>
        );
      })}
    </tr>
  );
};

export default memo(MenuRow);
