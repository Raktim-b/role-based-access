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
}) => {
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

  const departmentOptions = [
    { value: "all", label: "All Department" },

    ...departments.map((department) => ({
      value: String(department.id),
      label: department.name,
    })),
  ];
  return (
    <div className="d-flex flex-wrap align-items-end gap-3 mb-3">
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

      <button
        type="button"
        className="btn save-access-btn"
        onClick={onSave}
        disabled={!hasChanges || !!busy}
      >
        {busy === "save" ? "Saving..." : "Save access"}
      </button>

      <button
        type="button"
        className="btn add-menu-btn d-flex align-items-center gap-2"
        onClick={() => onMenuAction("add")}
        disabled={!!busy || hasChanges}
      >
        <Plus size={16} />
        Add Menu
      </button>
    </div>
  );
};

export default MenuFilters;
