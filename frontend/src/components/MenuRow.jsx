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
  isAuditMode = false,
  getDoneState,
  onDoneChange,
  isAdmin = false,
  onApprove,
}) => {
  const hasChildren = menu.children?.length > 0;

  const actionsDisabled = !!busy || hasChanges || isAuditMode;

  const latestUserAudit = latestUserAuditMap?.get(String(menu.id));

  const rowClass =
    level === 0 ? "parent-row" : level === 1 ? "group-row" : "menu-row";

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
            {!isAuditMode && (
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
            )}

            {/* View users and latest user change */}
            {(isAuditMode
              ? !!latestUserAudit
              : menu.hasUsers || latestUserAudit) && (
              <MenuUserAuditIndicator
                log={latestUserAudit}
                menuName={menu.name}
                onClick={() =>
                  isAuditMode ? onUserAudit(menu) : openUserModal(menu, "list")
                }
              />
            )}

            {/* User audit history */}
            {(!isAuditMode || latestUserAudit) && (
              <button
                type="button"
                className="menu-user-action"
                title="View user history"
                aria-label={`View user history for ${menu.name}`}
                onClick={() => onUserAudit(menu)}
              >
                <History size={15} />
              </button>
            )}

            {/* Menu CRUD actions */}
            {!isAuditMode && (
              <>
                <button
                  type="button"
                  className="menu-user-action"
                  title="Add child menu"
                  onClick={() => onMenuAction("add", menu)}
                  disabled={actionsDisabled}
                >
                  <Plus size={14} />
                </button>

                <button
                  type="button"
                  className="menu-user-action"
                  title="Edit menu"
                  onClick={() => onMenuAction("edit", menu)}
                  disabled={actionsDisabled}
                >
                  <Pencil size={14} />
                </button>

                <button
                  type="button"
                  className="menu-user-action text-danger"
                  title="Delete menu"
                  onClick={() => onMenuAction("delete", menu)}
                  disabled={actionsDisabled}
                >
                  <Trash2 size={14} />
                </button>
              </>
            )}
          </div>
        </div>
      </td>

      {/* Role permission columns */}
      {/* Role permission columns */}
      {roles.map((role) => {
        const latestChange = latestAuditMap?.get(`${menu.id}-${role.id}`);

        // Hide unrelated fields in audit mode
        if (isAuditMode && !latestChange) {
          return <td key={role.id} className="audit-empty-cell" />;
        }

        // Permission dropdown value
        const value =
          isAuditMode && latestChange
            ? String(latestChange.newValue)
            : getPermissionValue(menu.id, role.id);

        const doneState = getDoneState(menu.id, role.id);

        // Implementation pending
        const isPending = !isAuditMode && doneState.hasPendingChange;

        // Implementation completed by user
        const isCompleted =
          !isAuditMode && doneState.hasChangeHistory && doneState.checked;

        // Waiting for admin approval
        const isAwaitingApproval = isCompleted && !doneState.approved;

        // Latest permission audit visibility
        const showLatestChange =
          latestChange && (isAuditMode || !doneState.checked);

        // Implementation Done checkbox
        const showDoneCheckbox =
          !isAuditMode && doneState.hasChangeHistory && !doneState.checked;

        // Admin approval checkbox
        const showApprovalCheckbox = isAdmin && isAwaitingApproval;

        // Background animation
        const cellClass = isAwaitingApproval
          ? "permission-completed-cell"
          : isPending
            ? "permission-pending-cell"
            : "";

        return (
          <td key={role.id} className={cellClass}>
            <div className="permission-cell">
              {/* Permission dropdown */}
              <select
                className={`form-select form-select-sm permission-select-${value} ${
                  !isAdmin ? "permission-readonly" : ""
                }`}
                disabled={disabled || isAuditMode || !isAdmin}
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

              {/* Latest permission audit */}
              {showLatestChange && <LatestChangeIndicator log={latestChange} />}

              {/* Permission history */}
              <button
                type="button"
                className="permission-history-btn"
                title="View permission history"
                aria-label={`View history for ${menu.name} - ${role.name}`}
                onClick={() => onAudit({ menu, role })}
              >
                <History size={15} />
              </button>

              {/* Implementation Done checkbox */}
              {showDoneCheckbox && (
                <span
                  className="permission-done-wrapper"
                  title={
                    hasChanges
                      ? "Save access before updating done status"
                      : !doneState.canUpdate
                        ? "Save all applicable permissions first"
                        : doneState.isAllDepartments
                          ? "Mark all departments as done"
                          : "Mark implementation as done"
                  }
                >
                  <input
                    type="checkbox"
                    className="permission-done-check"
                    checked={doneState.checked}
                    ref={(element) => {
                      if (element) {
                        element.indeterminate = doneState.mixed;
                      }
                    }}
                    disabled={
                      disabled || !!busy || hasChanges || !doneState.canUpdate
                    }
                    aria-label={`Implementation done for ${menu.name} - ${role.name}`}
                    onChange={(e) =>
                      onDoneChange(
                        menu.id,
                        role.id,
                        e.target.checked,
                        menu.name,
                        role.name,
                      )
                    }
                  />
                </span>
              )}

              {/* Admin approval checkbox */}
              {showApprovalCheckbox && (
                <span
                  className="permission-done-wrapper"
                  title="Approve completed implementation"
                >
                  <input
                    type="checkbox"
                    className="permission-done-check"
                    checked={false}
                    disabled={
                      disabled || !!busy || hasChanges || !doneState.canUpdate
                    }
                    aria-label={`Approve implementation for ${menu.name} - ${role.name}`}
                    onChange={(e) => {
                      if (e.target.checked) {
                        onApprove(menu.id, role.id, menu.name, role.name);
                      }
                    }}
                  />
                </span>
              )}
            </div>
          </td>
        );
      })}
    </tr>
  );
};

export default memo(MenuRow);
