import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { LogOut, UserRound } from "lucide-react";
import MenuFilters from "../components/MenuFilters";
import PermissionTable from "../components/PermissionTable";
import MenuModal from "../components/modals/MenuModal";

import api from "../service/api";
import MenuUserAuditModal from "../components/modals/MenuUserAuditModal";
import PermissionAuditHost from "../components/modals/PermissionAuditHost";
import PermissionDoneConfirm from "../components/modals/PermissionDoneConfirm";
import PermissionApprovalConfirm from "../components/modals/PermissionApprovalConfirm";

// Unique permission key
const getKey = (item) => `${item.departmentId}-${item.menuId}-${item.roleId}`;
const EMPTY_AUDIT_MAP = new Map();

const filterAuditMenus = (menus, changedIds) => {
  return menus.flatMap((menu) => {
    const children = filterAuditMenus(menu.children || [], changedIds);

    const hasChange = changedIds.has(String(menu.id));

    if (!hasChange && children.length === 0) {
      return [];
    }

    return [
      {
        ...menu,
        children,
      },
    ];
  });
};

const MenuAccess = ({ onLogout, username }) => {
  const [menuTree, setMenuTree] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);

  const [savedPermissions, setSavedPermissions] = useState([]);
  const [changedPermissions, setChangedPermissions] = useState({});

  const [menuId, setMenuId] = useState("all");
  const [departmentId, setDepartmentId] = useState("all");

  const [collapsedMenus, setCollapsedMenus] = useState([]);
  const [menuModal, setMenuModal] = useState(null);

  const [busy, setBusy] = useState("loading");
  const [message, setMessage] = useState("");

  // const [latestAudits, setLatestAudits] = useState(null);
  const [auditRefresh, setAuditRefresh] = useState(0);
  // const [latestUserAuditMap, setLatestUserAuditMap] = useState(() => new Map());

  const [userAuditMenu, setUserAuditMenu] = useState(null);
  const hasChanges = Object.keys(changedPermissions).length > 0;
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [auditUserId, setAuditUserId] = useState("none");
  const [auditResult, setAuditResult] = useState(null);
  const [doneConfirmation, setDoneConfirmation] = useState(null);
  const [accountRole, setAccountRole] = useState("user");
  const [approvalConfirmation, setApprovalConfirmation] = useState(null);

  const isAdmin = accountRole === "admin";
  const isAuditMode = auditUserId !== "none";
  const auditKey = JSON.stringify([
    departmentId,
    auditUserId,
    username,
    auditRefresh,
  ]);
  const permissionHistoryKeys =
    auditResult?.key === auditKey
      ? auditResult.permissionHistoryKeys
      : undefined;
  // Load initial data
  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const config = { signal: controller.signal };

        const [menuRes, deptRes, roleRes] = await Promise.all([
          api.get("/menu/tree", config),
          api.get("/department", config),
          api.get("/role", config),
        ]);

        const departmentList = deptRes.data.data;

        setMenuTree(menuRes.data.data);
        setDepartments(departmentList);
        setRoles(roleRes.data.data);

        // Fetch all department permissions once
        const permissionResponses = await Promise.all(
          departmentList.map((dept) =>
            api.get("/permission", {
              ...config,
              params: { departmentId: dept.id },
            }),
          ),
        );

        const permissionData = permissionResponses.flatMap((res, index) =>
          res.data.data.map((item) => ({
            ...item,
            departmentId: item.departmentId ?? departmentList[index].id,
          })),
        );

        setSavedPermissions(permissionData);
      } catch (error) {
        if (!controller.signal.aborted) {
          setMessage("Failed to fetch data");
          console.error(error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setBusy("");
        }
      }
    };

    fetchData();

    return () => controller.abort();
  }, []);

  // Filter main menus
  const filteredMenus = useMemo(() => {
    if (!menuId) return [];

    if (menuId === "all") {
      return menuTree;
    }

    return menuTree.filter((menu) => String(menu.id) === String(menuId));
  }, [menuTree, menuId]);

  // Saved permission lookup
  const savedPermissionMap = useMemo(() => {
    return new Map(savedPermissions.map((item) => [getKey(item), item]));
  }, [savedPermissions]);
  const getDoneState = useCallback(
    (menuId, roleId) => {
      const selectedDepartments =
        departmentId === "all"
          ? departments
          : departments.filter(
              (dept) => String(dept.id) === String(departmentId),
            );

      const records = selectedDepartments.map((dept) =>
        savedPermissionMap.get(`${dept.id}-${menuId}-${roleId}`),
      );

      const completedCount = records.filter(
        (record) => record?.isDone === true || record?.isDone === 1,
      ).length;

      // Check whether a changed permission is still pending
      const hasPendingChange = records.some(
        (record) => record && Number(record.revision) > 0 && !record.isDone,
      );
      const hasChangeHistory =
        records.some((record) => Number(record?.revision) > 0) ||
        Boolean(permissionHistoryKeys?.has(`${menuId}-${roleId}`)); // Check whether all selected department permissions
      // have been approved by the admin
      const approved =
        records.length > 0 &&
        records.every(
          (record) =>
            (record?.isDone === true || record?.isDone === 1) &&
            (record?.isApproved === true || record?.isApproved === 1),
        );
      return {
        checked: records.length > 0 && completedCount === records.length,

        mixed: completedCount > 0 && completedCount < records.length,

        canUpdate: records.length > 0 && records.every(Boolean),

        isAllDepartments: departmentId === "all",

        hasPendingChange,
        hasChangeHistory,
        approved,
      };
    },
    [departmentId, departments, savedPermissionMap, permissionHistoryKeys],
  );
  const handleDoneChange = async (menuId, roleId, isDone) => {
    if (busy || hasChanges || isAuditMode) return;

    const selectedDepartments =
      departmentId === "all"
        ? departments
        : departments.filter(
            (dept) => String(dept.id) === String(departmentId),
          );

    const records = selectedDepartments.map((dept) =>
      savedPermissionMap.get(`${dept.id}-${menuId}-${roleId}`),
    );

    if (!records.length || records.some((record) => !record)) {
      setMessage("Save all applicable permissions first");
      return;
    }

    try {
      setBusy("updating-done");
      setMessage("");

      const updatedPermissions = [];
      let failed = 0;

      // Process departments in batches
      for (let i = 0; i < records.length; i += 10) {
        const batch = records.slice(i, i + 10);

        const results = await Promise.allSettled(
          batch.map((permission) =>
            api.patch("/permission/done", {
              departmentId: permission.departmentId,
              menuId,
              roleId,
              isDone,
              revision: permission.revision,
            }),
          ),
        );

        results.forEach((result) => {
          if (result.status === "fulfilled" && result.value.data.success) {
            updatedPermissions.push(result.value.data.data);
          } else {
            failed++;

            // Refresh outdated permissions
            if (
              result.status === "rejected" &&
              result.reason?.response?.status === 409
            ) {
              const latest = result.reason.response.data.data;

              if (latest) {
                updatedPermissions.push(latest);
              }
            }
          }
        });
      }

      // Update saved permission state
      setSavedPermissions((prev) => {
        const map = new Map(prev.map((item) => [getKey(item), item]));

        updatedPermissions.forEach((item) => {
          map.set(getKey(item), item);
        });

        return Array.from(map.values());
      });

      setMessage(
        failed
          ? `${failed} department updates failed. Review permissions and retry.`
          : isDone
            ? "Permission marked as done successfully"
            : "Permission marked as pending successfully",
      );
    } catch (error) {
      console.error(error);

      setMessage("Failed to update done status");
    } finally {
      setBusy("");
    }
  };
  // Handle admin approval checkbox
  const handleApprove = async (menuId, roleId) => {
    // Only admin can approve
    if (!isAdmin || busy || hasChanges || isAuditMode) {
      return;
    }

    // Get selected departments
    const selectedDepartments =
      departmentId === "all"
        ? departments
        : departments.filter(
            (dept) => String(dept.id) === String(departmentId),
          );

    // Get corresponding permission records
    const records = selectedDepartments.map((dept) =>
      savedPermissionMap.get(`${dept.id}-${menuId}-${roleId}`),
    );

    // Validate applicable permissions
    if (!records.length || records.some((record) => !record)) {
      setMessage("Applicable permissions not found");
      return;
    }

    // Check whether implementation is complete
    if (
      records.some((record) => record.isDone !== true && record.isDone !== 1)
    ) {
      setMessage("Permission must be marked as done before approval");

      return;
    }

    // Find permissions that are not approved
    const pendingApprovals = records.filter(
      (record) => record.isApproved !== true && record.isApproved !== 1,
    );

    if (!pendingApprovals.length) {
      setMessage("Permission already approved");
      return;
    }

    try {
      setBusy("approving");
      setMessage("");

      const updatedPermissions = [];

      let failed = 0;
      let failureMessage = "";

      // Process departments in batches
      for (let i = 0; i < pendingApprovals.length; i += 10) {
        const batch = pendingApprovals.slice(i, i + 10);

        const results = await Promise.allSettled(
          batch.map((permission) =>
            api.patch("/permission/approve", {
              departmentId: permission.departmentId,
              menuId: permission.menuId,
              roleId: permission.roleId,
              revision: Number(permission.revision),
            }),
          ),
        );

        results.forEach((result) => {
          if (
            result.status === "fulfilled" &&
            result.value.data.success &&
            result.value.data.data
          ) {
            updatedPermissions.push(result.value.data.data);

            return;
          }

          failed++;

          if (result.status === "rejected") {
            failureMessage =
              result.reason?.response?.data?.message || failureMessage;

            // Refresh outdated permissions
            if (result.reason?.response?.status === 409) {
              const latest = result.reason.response.data.data;

              if (latest) {
                updatedPermissions.push(latest);
              }
            }
          }
        });
      }

      // Update saved permissions after approval
      setSavedPermissions((prev) => {
        const map = new Map(prev.map((item) => [getKey(item), item]));

        updatedPermissions.forEach((item) => {
          const key = getKey(item);

          map.set(key, {
            ...map.get(key),
            ...item,
          });
        });

        return Array.from(map.values());
      });

      // Display result
      setMessage(
        failed
          ? `${failed} approvals failed. ${
              failureMessage || "Review permissions and retry."
            }`
          : "Permission approved successfully",
      );
    } catch (error) {
      console.error("Failed to approve permission", error);

      setMessage(
        error.response?.data?.message || "Failed to approve permission",
      );
    } finally {
      setBusy("");
    }
  }; // Open admin approval confirmation
  const requestApprovalConfirmation = (menuId, roleId, menuName, roleName) => {
    if (!isAdmin || busy || hasChanges || isAuditMode) {
      return;
    }

    setApprovalConfirmation({
      menuId,
      roleId,
      menuName,
      roleName,
    });
  }; // Confirm admin approval
  const confirmApproval = () => {
    if (!approvalConfirmation) return;

    const { menuId, roleId } = approvalConfirmation;

    setApprovalConfirmation(null);

    handleApprove(menuId, roleId);
  };
  const requestDoneConfirmation = (
    menuId,
    roleId,
    isDone,
    menuName,
    roleName,
  ) => {
    if (!isDone || busy || hasChanges || isAuditMode) return;

    setDoneConfirmation({
      menuId,
      roleId,
      menuName,
      roleName,
      departmentName:
        departmentId === "all"
          ? "All departments"
          : departments.find((dept) => String(dept.id) === String(departmentId))
              ?.name,
    });
  };
  // Merge saved permissions and unsaved changes
  const permissions = useMemo(() => {
    const map = new Map(savedPermissionMap);

    Object.values(changedPermissions).forEach((item) => {
      map.set(getKey(item), item);
    });

    return Array.from(map.values());
  }, [savedPermissionMap, changedPermissions]);

  // Handle permission change
  const handlePermissionChange = useCallback(
    (menuId, roleId, isAllowed) => {
      if (!isAdmin || isAuditMode) return;
      const selectedDepartments =
        departmentId === "all" || !departmentId
          ? departments
          : departments.filter(
              (dept) => String(dept.id) === String(departmentId),
            );

      setChangedPermissions((prev) => {
        const updated = { ...prev };

        selectedDepartments.forEach((dept) => {
          const permission = {
            departmentId: dept.id,
            menuId,
            roleId,
            isAllowed,
          };

          const key = getKey(permission);

          const existing = savedPermissionMap.get(key);

          const existingValue =
            existing?.isAllowed === true || existing?.isAllowed === 1;

          // Remove change if permission returns to original value
          if (existing && existingValue === isAllowed) {
            delete updated[key];
          } else {
            updated[key] = permission;
          }
        });

        return updated;
      });

      setMessage("");
    },
    [departmentId, departments, savedPermissionMap, isAdmin, isAuditMode],
  );

  // Save changed permissions
  const handleSave = async () => {
    if (!isAdmin || isAuditMode || !hasChanges || busy) {
      return;
    }

    setBusy("saving");
    setMessage("");

    const changes = Object.values(changedPermissions);
    const successful = [];
    let failed = 0;

    try {
      // Save in batches instead of sending unlimited requests at once
      for (let i = 0; i < changes.length; i += 10) {
        const batch = changes.slice(i, i + 10);

        const results = await Promise.allSettled(
          batch.map((item) => api.put("/permission/single", item)),
        );

        results.forEach((result, index) => {
          if (
            result.status === "fulfilled" &&
            result.value.data.success !== false
          ) {
            successful.push({
              ...batch[index],
              ...result.value.data.data,
            });
          } else {
            failed++;
          }
        });
      }

      // Update successfully saved permissions
      setSavedPermissions((prev) => {
        const map = new Map(prev.map((item) => [getKey(item), item]));

        successful.forEach((item) => {
          map.set(getKey(item), item);
        });

        return Array.from(map.values());
      });

      // Remove only successfully saved changes
      setChangedPermissions((prev) => {
        const updated = { ...prev };

        successful.forEach((item) => {
          delete updated[getKey(item)];
        });

        return updated;
      });

      setMessage(
        failed
          ? `${failed} permissions could not be saved. Please retry.`
          : "Permissions saved successfully",
      );
      setAuditRefresh((prev) => prev + 1);
    } finally {
      setBusy("");
    }
  };

  // Expand or collapse individual menu
  const toggleMenu = useCallback((id) => {
    setCollapsedMenus((prev) =>
      prev.includes(id)
        ? prev.filter((menuId) => menuId !== id)
        : [...prev, id],
    );
  }, []);

  // Refresh menu tree after menu CRUD
  const refreshMenus = useCallback(async () => {
    const res = await api.get("/menu/tree");

    const updatedMenus = res.data.data;

    setMenuTree(updatedMenus);

    setMenuId((prev) => {
      if (!prev || prev === "all") return prev;

      return updatedMenus.some((menu) => String(menu.id) === String(prev))
        ? prev
        : "all";
    });
  }, []);

  // Add, edit and delete menu
  const handleMenuAction = useCallback(
    async (action, menu = null) => {
      if (busy || hasChanges) return;

      setMessage("");

      if (action === "delete") {
        const confirmed = window.confirm(
          menu.children?.length
            ? `Delete "${menu.name}" and its submenus?`
            : `Delete "${menu.name}"?`,
        );

        if (!confirmed) return;

        try {
          setBusy("deleting");

          await api.delete(`/menu/${menu.id}`);

          // Collect deleted menu and child menu IDs
          const deletedIds = new Set();

          const collectIds = (item) => {
            deletedIds.add(item.id);
            item.children?.forEach(collectIds);
          };

          collectIds(menu);

          // Remove deleted menu permissions from local state
          setSavedPermissions((prev) =>
            prev.filter((item) => !deletedIds.has(item.menuId)),
          );

          await refreshMenus();

          setMessage("Menu deleted successfully");
        } catch (error) {
          console.error(error);
          setMessage("Failed to delete or refresh menu");
        } finally {
          setBusy("");
        }

        return;
      }

      setMenuModal({ action, menu });
    },
    [busy, hasChanges, refreshMenus],
  );

  // After creating or updating menu
  const handleMenuSaved = async () => {
    setMenuModal(null);

    try {
      setBusy("loading");

      await refreshMenus();

      setMessage("Menu saved successfully");
    } catch (error) {
      setMessage("Menu saved, but failed to refresh menus");
    } finally {
      setBusy("");
    }
  };
  // useEffect(() => {
  //   if (!departmentId) return;

  //   const controller = new AbortController();

  //   const fetchLatestAudits = async () => {
  //     try {
  //       const res = await api.get("/permission/audit/latest", {
  //         params: { departmentId },
  //         signal: controller.signal,
  //       });

  //       if (!controller.signal.aborted) {
  //         setLatestAudits({
  //           departmentId,
  //           map: new Map(
  //             res.data.data
  //               .filter((log) => log.username !== username)
  //               .map((log) => [`${log.menuId}-${log.roleId}`, log]),
  //           ),
  //         });
  //       }
  //     } catch (error) {
  //       if (!controller.signal.aborted) {
  //         console.error("Failed to fetch latest permission history");
  //       }
  //     }
  //   };

  //   fetchLatestAudits();

  //   return () => controller.abort();
  // }, [departmentId, auditRefresh]);
  const auditRef = useRef(null);

  const openAudit = useCallback(
    (data) => {
      auditRef.current?.open(data);
    },
    [departmentId, auditRefresh, username],
  );

  useEffect(() => {
    const controller = new AbortController();

    const fetchAudits = async () => {
      try {
        const isSpecificUser = auditUserId !== "none" && auditUserId !== "all";

        const actorParams = isSpecificUser ? { actorId: auditUserId } : {};

        const [permissionRes, userRes] = await Promise.all([
          api.get("/permission/audit/latest", {
            params: {
              departmentId,
              ...actorParams,
            },
            signal: controller.signal,
          }),

          api.get("/menu-user/audit/latest", {
            params: actorParams,
            signal: controller.signal,
          }),
        ]);

        if (controller.signal.aborted) return;

        // Include history from all users
        const permissionHistoryKeys = new Set(
          permissionRes.data.data.map((log) => `${log.menuId}-${log.roleId}`),
        );

        // Hide own indicators only in normal mode
        const permissionLogs = permissionRes.data.data.filter(
          (log) => auditUserId !== "none" || log.username !== username,
        );

        const userLogs = userRes.data.data.filter(
          (log) => auditUserId !== "none" || log.actorName !== username,
        );

        const permissionMap = new Map(
          permissionLogs.map((log) => [`${log.menuId}-${log.roleId}`, log]),
        );

        const userMap = new Map(
          userLogs.map((log) => [String(log.menuId), log]),
        );

        setAuditResult({
          key: auditKey,
          permissionMap,
          userMap,
          permissionHistoryKeys,
          error: "",
        });
      } catch (error) {
        if (controller.signal.aborted) return;

        console.error("Failed to fetch audit changes", error);

        setAuditResult({
          key: auditKey,
          permissionMap: EMPTY_AUDIT_MAP,
          userMap: EMPTY_AUDIT_MAP,
          error: "Failed to fetch audit changes",
        });
      }
    };

    fetchAudits();

    return () => controller.abort();
  }, [auditKey, departmentId, auditUserId, username]);
  const activeAudits = auditResult?.key === auditKey ? auditResult : null;

  const latestAuditMap = activeAudits?.permissionMap || EMPTY_AUDIT_MAP;

  const latestUserAuditMap = activeAudits?.userMap || EMPTY_AUDIT_MAP;

  const auditLoading = !activeAudits;

  const auditError = activeAudits?.error || "";
  const changedMenuIds = useMemo(() => {
    const ids = new Set();

    latestAuditMap.forEach((log) => {
      ids.add(String(log.menuId));
    });

    latestUserAuditMap.forEach((log) => {
      ids.add(String(log.menuId));
    });

    return ids;
  }, [latestAuditMap, latestUserAuditMap]);

  const handleUsersChanged = async () => {
    try {
      await refreshMenus();
    } finally {
      setAuditRefresh((prev) => prev + 1);
    }
  };

  const changedMainMenuIds = useMemo(() => {
    const ids = new Set();

    const hasAuditChange = (menu) =>
      changedMenuIds.has(String(menu.id)) ||
      (menu.children || []).some(hasAuditChange);

    menuTree.forEach((menu) => {
      if (hasAuditChange(menu)) {
        ids.add(String(menu.id));
      }
    });

    return ids;
  }, [menuTree, changedMenuIds]);
  const visibleMenus = useMemo(() => {
    if (!isAuditMode) {
      return filteredMenus;
    }

    return filterAuditMenus(filteredMenus, changedMenuIds);
  }, [filteredMenus, changedMenuIds, isAuditMode]);
  const handleAuditUserChange = (value) => {
    if (busy || hasChanges) return;

    setAuditUserId(value);
    setCollapsedMenus([]);
    setMessage("");
  };
  useEffect(() => {
    const controller = new AbortController();

    const fetchRegisteredUsers = async () => {
      try {
        const res = await api.get("/auth/users", {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setRegisteredUsers(res.data.data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Failed to fetch registered users", error);
        }
      }
    };

    fetchRegisteredUsers();

    return () => controller.abort();
  }, []);
  // Fetch current authenticated account role
  useEffect(() => {
    const controller = new AbortController();

    const fetchAccountRole = async () => {
      try {
        const res = await api.get("/auth/me", {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setAccountRole(
            res.data.data.accountRole === "admin" ? "admin" : "user",
          );
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Failed to fetch account role", error);

          setAccountRole("user");
        }
      }
    };

    setAccountRole("user");
    fetchAccountRole();

    return () => controller.abort();
  }, [username]);
  return (
    <div className="menu-access-page">
      <div className="menu-access-card">
        {/* Page heading */}
        <div className="menu-access-header">
          <h2>Menu access</h2>

          <div className="d-flex align-items-center gap-3">
            <div className="logged-in-user">
              <div className="user-avatar">
                <UserRound size={17} />
              </div>

              <span>{username}</span>

              {isAdmin && <span className="badge bg-primary">Admin</span>}
            </div>

            <button
              type="button"
              className="btn admin-logout-btn d-flex align-items-center gap-2"
              onClick={onLogout}
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>

        <p className="text-secondary">
          Select a main menu and a department to configure role permissions.
        </p>

        {/* Filters */}
        <MenuFilters
          mainMenus={menuTree}
          departments={departments}
          menuId={menuId}
          setMenuId={setMenuId}
          departmentId={departmentId}
          setDepartmentId={setDepartmentId}
          onSave={handleSave}
          onMenuAction={handleMenuAction}
          busy={busy}
          hasChanges={hasChanges}
          changedMainMenuIds={changedMainMenuIds}
          registeredUsers={
            isAdmin
              ? registeredUsers
              : registeredUsers.filter((user) => user.accountRole !== "admin")
          }
          auditUserId={auditUserId}
          setAuditUserId={handleAuditUserChange}
          isAuditMode={isAuditMode}
          isAdmin={isAdmin}
        />

        {/* Status message */}
        {message && <p className="mt-3 mb-2">{message}</p>}

        {busy === "loading" || (isAuditMode && auditLoading) ? (
          <div className="text-center py-5">
            <div className="spinner-border spinner-border-sm me-2" />
            Loading menu access...
          </div>
        ) : isAuditMode && auditError ? (
          <div className="empty-state text-danger">{auditError}</div>
        ) : !menuId ? (
          <div className="empty-state">
            Select a main menu to see its submenus.
          </div>
        ) : isAuditMode && !visibleMenus.length ? (
          <div className="empty-state">
            No changes found for the selected filter.
          </div>
        ) : (
          <PermissionTable
            menus={visibleMenus}
            roles={roles}
            permissions={permissions}
            departments={departments}
            departmentId={departmentId}
            disabled={!!busy || isAuditMode}
            busy={busy}
            hasChanges={hasChanges}
            collapsedMenus={collapsedMenus}
            toggleMenu={toggleMenu}
            onPermissionChange={handlePermissionChange}
            onMenuAction={handleMenuAction}
            onAudit={openAudit}
            latestAuditMap={latestAuditMap}
            onUsersChanged={handleUsersChanged}
            latestUserAuditMap={latestUserAuditMap}
            onUserAudit={setUserAuditMenu}
            isAuditMode={isAuditMode}
            getDoneState={getDoneState}
            onDoneChange={requestDoneConfirmation}
            isAdmin={isAdmin}
            onApprove={requestApprovalConfirmation}
          />
        )}

        <PermissionAuditHost
          ref={auditRef}
          departmentId={departmentId}
          departmentName={
            departmentId === "all"
              ? "All Departments"
              : departments.find(
                  (dept) => String(dept.id) === String(departmentId),
                )?.name
          }
        />
        {/* Menu user audit history modal */}
        {userAuditMenu && (
          <MenuUserAuditModal
            key={userAuditMenu.id}
            menu={userAuditMenu}
            onClose={() => setUserAuditMenu(null)}
          />
        )}
        {/* Menu CRUD modal */}
        {menuModal && (
          <MenuModal
            action={menuModal.action}
            menu={menuModal.menu}
            mainMenus={menuTree}
            onClose={() => setMenuModal(null)}
            onSaved={handleMenuSaved}
          />
        )}
        {doneConfirmation && (
          <PermissionDoneConfirm
            details={doneConfirmation}
            onClose={() => setDoneConfirmation(null)}
            onConfirm={() => {
              const { menuId, roleId } = doneConfirmation;

              setDoneConfirmation(null);

              handleDoneChange(menuId, roleId, true);
            }}
          />
        )}
        {/* Admin approval confirmation modal */}
        {approvalConfirmation && (
          <PermissionApprovalConfirm
            menuName={approvalConfirmation.menuName}
            roleName={approvalConfirmation.roleName}
            departmentName={
              departmentId === "all"
                ? "All Departments"
                : departments.find(
                    (dept) => String(dept.id) === String(departmentId),
                  )?.name
            }
            onConfirm={confirmApproval}
            onClose={() => setApprovalConfirmation(null)}
          />
        )}
      </div>
    </div>
  );
};

export default MenuAccess;
