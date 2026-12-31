import { Plus } from "lucide-react";
import SearchableSelect from "./SearchableSelect";

const MenuFilters = ({
  mainMenus,
  departments,
  menuId,
  setMenuId,
  departmentId,
  setDepartmentId,
  onSave,
  onMenuAction,
  busy,
  hasChanges,
  changedMainMenuIds,
  registeredUsers = [],
  auditUserId,
  setAuditUserId,
  isAuditMode,
  isAdmin = false,
}) => {
  // Main menu options
  const menuOptions = [
    {
      value: "all",
      label: "All main menus",
    },

    ...mainMenus.map((menu) => ({
      value: String(menu.id),
      label: menu.name,
      hasAuditChange: changedMainMenuIds?.has(String(menu.id)),
    })),
  ];

  // Department options
  const departmentOptions = [
    {
      value: "all",
      label: "All Department",
    },

    ...departments.map((department) => ({
      value: String(department.id),
      label: department.name,
    })),
  ];

  // Registered user options
  const userOptions = [
    {
      value: "none",
      label: "Select none",
    },
    {
      value: "all",
      label: "All",
    },

    ...registeredUsers.map((user) => ({
      value: String(user.id),
      label: user.username,
    })),
  ];

  return (
    <div className="d-flex align-items-end flex-wrap gap-3 mb-4">
      {/* Main menu */}
      <div className="filter-item">
        <label className="form-label" htmlFor="main-menu">
          Main menu
        </label>

        <SearchableSelect
          id="main-menu"
          options={menuOptions}
          value={menuId}
          onChange={setMenuId}
          placeholder="Search menu..."
          disabled={!!busy}
        />
      </div>

      {/* Department */}
      <div className="filter-item">
        <label className="form-label" htmlFor="department">
          Department
        </label>

        <SearchableSelect
          id="department"
          options={departmentOptions}
          value={departmentId}
          onChange={setDepartmentId}
          placeholder="Search department..."
          disabled={!!busy}
        />
      </div>

      {/* Changes by */}
      <div className="filter-item">
        <label className="form-label" htmlFor="audit-user">
          Changes by
        </label>

        <SearchableSelect
          id="audit-user"
          options={userOptions}
          value={auditUserId}
          onChange={setAuditUserId}
          placeholder="Search user..."
          disabled={!!busy || hasChanges}
        />
      </div>

      {/* Save access */}
      <button
        type="button"
        className="btn save-access-btn"
        onClick={onSave}
        disabled={!isAdmin || !!busy || !hasChanges || isAuditMode}
      >
        {busy === "saving" ? "Saving..." : "Save access"}
      </button>

      {/* Add menu */}
      <button
        type="button"
        className="btn add-menu-btn d-flex align-items-center gap-2"
        onClick={() => onMenuAction("add", null)}
        disabled={!!busy || hasChanges || isAuditMode}
      >
        <Plus size={16} />
        Add Menu
      </button>
    </div>
  );
};

export default MenuFilters;
