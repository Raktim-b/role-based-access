import { useEffect, useState } from "react";
import api from "../service/api";
import MenuFilters from "../components/MenuFilters";
import PermissionTable from "../components/PermissionTable";
import MenuModal from "../components/modals/MenuModal";

const MenuAccess = () => {
  const [menuTree, setMenuTree] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);

  const [menuId, setMenuId] = useState("all");
  const [departmentId, setDepartmentId] = useState("all");
  const [loadedDepartmentId, setLoadedDepartmentId] = useState("");

  const [changedPermissions, setChangedPermissions] = useState([]);
  const [menuModal, setMenuModal] = useState(null);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  // Filter selected main menu
  const menus =
    menuId === "all"
      ? menuTree
      : menuTree.filter((menu) => menu.id === Number(menuId));

  // Get selected department IDs
  const selectedDepartmentIds =
    departmentId === "all"
      ? departments.map((dept) => dept.id)
      : [Number(departmentId)];

  // Fetch menu tree
  const getMenus = async () => {
    const res = await api.get("/menu/tree");

    const data = res.data.data;

    setMenuTree(data);

    setMenuId((prev) =>
      prev === "all" || data.some((menu) => menu.id === Number(prev))
        ? prev
        : "",
    );
  };

  // Fetch initial data
  const getInitialData = async () => {
    try {
      await getMenus();

      const deptRes = await api.get("/department");
      const roleRes = await api.get("/role");

      setDepartments(deptRes.data.data);
      setRoles(roleRes.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getInitialData();
  }, []);

  // Fetch department permissions
  useEffect(() => {
    let ignore = false;

    setPermissions([]);
    setLoadedDepartmentId("");

    const getPermissions = async () => {
      try {
        const ids =
          departmentId === "all"
            ? departments.map((dept) => dept.id)
            : [Number(departmentId)];

        if (!ids.length) return;

        const responses = await Promise.all(
          ids.map((id) => api.get(`/permission?departmentId=${id}`)),
        );

        if (!ignore) {
          setPermissions(responses.flatMap((res) => res.data.data));

          setLoadedDepartmentId(departmentId);
        }
      } catch (error) {
        console.log(error);

        if (!ignore) {
          setMessage("Failed to fetch permissions");
        }
      }
    };

    getPermissions();

    return () => {
      ignore = true;
    };
  }, [departmentId, departments, menuTree]);

  // Change department
  const handleDepartmentChange = (id) => {
    if (
      changedPermissions.length &&
      !window.confirm("Discard unsaved permissions?")
    ) {
      return;
    }

    setLoadedDepartmentId("");
    setDepartmentId(id);
    setChangedPermissions([]);
    setMessage("");
  };

  // Get permission value
  const getPermissionValue = (menuId, roleId) => {
    const allowedCount = selectedDepartmentIds.filter((id) =>
      permissions.some(
        (item) =>
          item.departmentId === id &&
          item.menuId === menuId &&
          item.roleId === roleId &&
          item.isAllowed,
      ),
    ).length;

    if (allowedCount === 0) {
      return "false";
    }

    if (allowedCount === selectedDepartmentIds.length) {
      return "true";
    }

    return "mixed";
  };

  // Change permission for selected departments
  const handlePermissionChange = (menuId, roleId, isAllowed) => {
    const newPermissions = selectedDepartmentIds.map((id) => ({
      departmentId: id,
      menuId,
      roleId,
      isAllowed,
    }));

    const updatePermission = (prev) => [
      ...prev.filter(
        (item) =>
          !(
            selectedDepartmentIds.includes(item.departmentId) &&
            item.menuId === menuId &&
            item.roleId === roleId
          ),
      ),
      ...newPermissions,
    ];

    setPermissions(updatePermission);
    setChangedPermissions(updatePermission);
    setMessage("");
  };

  // Save permissions
  const handleSave = async () => {
    setBusy("save");
    setMessage("");

    try {
      for (const permission of changedPermissions) {
        await api.put("/permission/single", permission);
      }

      setChangedPermissions([]);
      setMessage("Permissions saved successfully");
    } catch (error) {
      console.log(error);
      setMessage("Some permissions may not have saved. Please retry.");
    } finally {
      setBusy("");
    }
  };

  // Refresh after CRUD operations
  const refreshAfterCrud = async (successMessage) => {
    setMenuModal(null);
    setBusy("menu");
    setLoadedDepartmentId("");

    try {
      await getMenus();

      setMessage(successMessage);
    } catch (error) {
      console.log(error);
      setMessage("Menu changed successfully. Please reload the page.");
    } finally {
      setBusy("");
    }
  };

  // Add, Edit and Delete menu
  const handleMenuAction = async (action, menu = null) => {
    if (action === "add" || action === "edit") {
      setMenuModal({ action, menu });
      return;
    }

    if (action === "delete") {
      if (
        !window.confirm(
          `Are you sure you want to delete "${menu.name}"? Its submenus and permissions may also be affected.`,
        )
      ) {
        return;
      }

      setBusy("menu");

      try {
        await api.delete(`/menu/${menu.id}`);

        await refreshAfterCrud("Menu deleted successfully");
      } catch (error) {
        setMessage(error.response?.data?.message || "Failed to delete menu");
      } finally {
        setBusy("");
      }
    }
  };

  return (
    <section className="menu-access-section">
      <div className="menu-access-card">
        <h1 className="menu-access-title">Menu access</h1>

        <p className="menu-access-description">
          Select a main menu and a department to configure role permissions.
        </p>

        <MenuFilters
          mainMenus={menuTree}
          departments={departments}
          menuId={menuId}
          setMenuId={setMenuId}
          departmentId={departmentId}
          setDepartmentId={handleDepartmentChange}
          onSave={handleSave}
          onMenuAction={handleMenuAction}
          busy={busy}
          hasChanges={changedPermissions.length > 0}
        />

        {message && (
          <p className="save-message" role="status">
            {message}
          </p>
        )}

        {menuId ? (
          <PermissionTable
            key={menuId}
            menus={menus}
            roles={roles}
            getPermissionValue={getPermissionValue}
            disabled={!!busy || loadedDepartmentId !== departmentId}
            onPermissionChange={handlePermissionChange}
            onMenuAction={handleMenuAction}
            menuActionsDisabled={!!busy || changedPermissions.length > 0}
          />
        ) : (
          <div className="empty-state">
            Select a main menu to see its submenus.
          </div>
        )}
      </div>

      {menuModal && (
        <MenuModal
          action={menuModal.action}
          menu={menuModal.menu}
          mainMenus={menuTree}
          onClose={() => setMenuModal(null)}
          onSaved={() => refreshAfterCrud("Menu saved successfully")}
        />
      )}
    </section>
  );
};

export default MenuAccess;
