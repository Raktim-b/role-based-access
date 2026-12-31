import { useState, useMemo, useCallback, memo } from "react";
import MenuRow from "./MenuRow";
import MenuUserModal from "./modals/MenuUserModal";

const PermissionTable = ({
  menus = [],
  roles = [],
  permissions = [],
  departments = [],
  departmentId,
  disabled,
  busy,
  hasChanges,
  collapsedMenus = [],
  toggleMenu,
  onPermissionChange,
  onMenuAction,
  onAudit = { onAudit },
  latestAuditMap,
  onUsersChanged,
  latestUserAuditMap,
  onUserAudit,
  isAuditMode,
  getDoneState,
  onDoneChange,
  isAdmin = false,
  onApprove,
}) => {
  const [userModal, setUserModal] = useState(null);

  // Create permission lookup only when permission data changes
  const permissionMap = useMemo(() => {
    const map = new Map();

    const departmentIds = new Set(departments.map((dept) => String(dept.id)));

    permissions.forEach((item) => {
      const key = `${item.menuId}-${item.roleId}`;
      const deptId = String(item.departmentId);

      if (departmentIds.size && !departmentIds.has(deptId)) {
        return;
      }

      if (!map.has(key)) {
        map.set(key, {
          departments: new Set(),
          allowed: new Set(),
        });
      }

      const permission = map.get(key);

      permission.departments.add(deptId);

      if (item.isAllowed === true || item.isAllowed === 1) {
        permission.allowed.add(deptId);
      } else {
        permission.allowed.delete(deptId);
      }
    });

    return map;
  }, [permissions, departments]);

  // Get permission value without filtering the entire array
  const getPermissionValue = useCallback(
    (menuId, roleId) => {
      const permission = permissionMap.get(`${menuId}-${roleId}`);

      if (!permission) return "false";

      // Selected department
      if (departmentId && departmentId !== "all") {
        return permission.allowed.has(String(departmentId)) ? "true" : "false";
      }

      // All departments
      const totalDepartments =
        departments.length || permission.departments.size;

      if (permission.allowed.size === 0) return "false";

      if (permission.allowed.size === totalDepartments) {
        return "true";
      }

      return "mixed";
    },
    [permissionMap, departmentId, departments.length],
  );

  // Calculate visible menu rows only when menus or collapse state change
  const visibleMenus = useMemo(() => {
    const rows = [];
    const collapsed = new Set(collapsedMenus);

    const buildRows = (items, level = 0) => {
      items.forEach((menu) => {
        rows.push({
          menu,
          level,
          isCollapsed: collapsed.has(menu.id),
        });

        if (menu.children?.length && !collapsed.has(menu.id)) {
          buildRows(menu.children, level + 1);
        }
      });
    };

    buildRows(menus);

    return rows;
  }, [menus, collapsedMenus]);

  // Open user modal
  const openUserModal = useCallback((menu, mode) => {
    setUserModal({ menu, mode });
  }, []);

  // Close user modal
  const closeUserModal = useCallback(() => {
    setUserModal(null);
  }, []);
  const { pendingRoleCounts, completedRoleCounts } = useMemo(() => {
    const pending = {};
    const completed = {};

    if (isAuditMode) {
      return {
        pendingRoleCounts: pending,
        completedRoleCounts: completed,
      };
    }

    roles.forEach((role) => {
      pending[role.id] = 0;
      completed[role.id] = 0;
    });

    const countPermissions = (menuList) => {
      menuList.forEach((menu) => {
        roles.forEach((role) => {
          const doneState = getDoneState(menu.id, role.id);

          if (doneState.hasPendingChange) {
            pending[role.id]++;
          }

          if (doneState.hasChangeHistory && doneState.checked) {
            completed[role.id]++;
          }
        });

        // Include nested menus
        if (menu.children?.length) {
          countPermissions(menu.children);
        }
      });
    };

    countPermissions(menus);

    return {
      pendingRoleCounts: pending,
      completedRoleCounts: completed,
    };
  }, [menus, roles, getDoneState, isAuditMode]);
  return (
    <>
      <div className="permission-table-wrapper">
        <table className="table table-bordered permission-table mb-0">
          <thead>
            <tr>
              <th>Submenu</th>

              {roles.map((role) => (
                <th key={role.id}>
                  <div className="role-header">
                    <span>{role.name}</span>

                    {/* Pending count */}
                    {pendingRoleCounts[role.id] > 0 && (
                      <span
                        className="role-pending-count"
                        title={`${pendingRoleCounts[role.id]} pending implementations`}
                      >
                        {pendingRoleCounts[role.id]}
                      </span>
                    )}

                    {/* Completed count */}
                    {completedRoleCounts[role.id] > 0 && (
                      <span
                        className="role-completed-count"
                        title={`${completedRoleCounts[role.id]} completed implementations`}
                      >
                        {completedRoleCounts[role.id]}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {visibleMenus.map(({ menu, level, isCollapsed }) => (
              <MenuRow
                key={menu.id}
                menu={menu}
                level={level}
                roles={roles}
                isCollapsed={isCollapsed}
                disabled={disabled}
                busy={busy}
                hasChanges={hasChanges}
                toggleMenu={toggleMenu}
                onMenuAction={onMenuAction}
                onPermissionChange={onPermissionChange}
                getPermissionValue={getPermissionValue}
                openUserModal={openUserModal}
                onAudit={onAudit}
                latestAuditMap={latestAuditMap}
                latestUserAuditMap={latestUserAuditMap}
                onUserAudit={onUserAudit}
                isAuditMode={isAuditMode}
                getDoneState={getDoneState}
                onDoneChange={onDoneChange}
                isAdmin={isAdmin}
                onApprove={onApprove}
              />
            ))}
          </tbody>
        </table>
      </div>

      {userModal && (
        <MenuUserModal
          menu={userModal.menu}
          mode={userModal.mode}
          onClose={closeUserModal}
          onUsersChanged={onUsersChanged}
        />
      )}
    </>
  );
};

export default memo(PermissionTable);
