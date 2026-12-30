import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { LogOut, UserRound } from "lucide-react";
import MenuFilters from "../components/MenuFilters";
import PermissionTable from "../components/PermissionTable";
import MenuModal from "../components/modals/MenuModal";

import api from "../service/api";
import MenuUserAuditModal from "../components/modals/MenuUserAuditModal";
import PermissionAuditHost from "../components/modals/PermissionAuditHost";

// Unique permission key
const getKey = (item) => `${item.departmentId}-${item.menuId}-${item.roleId}`;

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

  const [latestAudits, setLatestAudits] = useState(null);
  const [auditRefresh, setAuditRefresh] = useState(0);
  const [latestUserAuditMap, setLatestUserAuditMap] = useState(() => new Map());

  const [userAuditMenu, setUserAuditMenu] = useState(null);
  const hasChanges = Object.keys(changedPermissions).length > 0;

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
    [departmentId, departments, savedPermissionMap],
  );

  // Save changed permissions
  const handleSave = async () => {
    if (!hasChanges || busy) return;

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
            successful.push(batch[index]);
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
  useEffect(() => {
    if (!departmentId) return;

    const controller = new AbortController();

    const fetchLatestAudits = async () => {
      try {
        const res = await api.get("/permission/audit/latest", {
          params: { departmentId },
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setLatestAudits({
            departmentId,
            map: new Map(
              res.data.data
                .filter((log) => log.username !== username)
                .map((log) => [`${log.menuId}-${log.roleId}`, log]),
            ),
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Failed to fetch latest permission history");
        }
      }
    };

    fetchLatestAudits();

    return () => controller.abort();
  }, [departmentId, auditRefresh]);
  const auditRef = useRef(null);

  const openAudit = useCallback(
    (data) => {
      auditRef.current?.open(data);
    },
    [departmentId, auditRefresh, username],
  );
  const fetchLatestUserAudits = useCallback(async () => {
    try {
      const res = await api.get("/menu-user/audit/latest");

      const auditMap = new Map(
        res.data.data
          .filter((log) => log.actorName !== username)
          .map((log) => [String(log.menuId), log]),
      );

      setLatestUserAuditMap(auditMap);
    } catch (error) {
      console.error("Failed to fetch latest user audits", error);
    }
  }, [username]);

  useEffect(() => {
    fetchLatestUserAudits();
  }, [fetchLatestUserAudits]);
  const handleUsersChanged = useCallback(async () => {
    await Promise.all([refreshMenus(), fetchLatestUserAudits()]);
  }, [refreshMenus, fetchLatestUserAudits]);

  const changedMainMenuIds = useMemo(() => {
    const changedIds = new Set();

    // Collect permission changes
    if (latestAudits?.departmentId === departmentId) {
      latestAudits.map.forEach((log) => {
        changedIds.add(String(log.menuId));
      });
    }

    // Collect assigned user changes
    latestUserAuditMap.forEach((log) => {
      changedIds.add(String(log.menuId));
    });

    // Check the main menu and all its nested submenus
    const hasAuditChange = (menu) => {
      return (
        changedIds.has(String(menu.id)) ||
        (menu.children || []).some(hasAuditChange)
      );
    };

    return new Set(
      menuTree.filter(hasAuditChange).map((menu) => String(menu.id)),
    );
  }, [menuTree, latestAudits, latestUserAuditMap, departmentId]);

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
        />

        {/* Status message */}
        {message && <p className="mt-3 mb-2">{message}</p>}

        {/* Permission table */}
        {busy === "loading" ? (
          <div className="text-center py-5">
            <div className="spinner-border spinner-border-sm me-2" />
            Loading menu access...
          </div>
        ) : !menuId ? (
          <div className="empty-state">
            Select a main menu to see its submenus.
          </div>
        ) : (
          <PermissionTable
            menus={filteredMenus}
            roles={roles}
            permissions={permissions}
            departments={departments}
            departmentId={departmentId}
            disabled={!!busy}
            busy={busy}
            hasChanges={hasChanges}
            collapsedMenus={collapsedMenus}
            toggleMenu={toggleMenu}
            onPermissionChange={handlePermissionChange}
            onMenuAction={handleMenuAction}
            onAudit={openAudit}
            latestAuditMap={
              latestAudits?.departmentId === departmentId
                ? latestAudits.map
                : null
            }
            onUsersChanged={handleUsersChanged}
            latestUserAuditMap={latestUserAuditMap}
            onUserAudit={setUserAuditMenu}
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
      </div>
    </div>
  );
};

export default MenuAccess;
