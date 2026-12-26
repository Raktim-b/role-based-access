import { Plus } from "lucide-react";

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
}) => {
  return (
    <div className="d-flex flex-wrap align-items-end gap-3 mb-3">
      <div className="filter-item">
        <label className="form-label">Main menu</label>

        <select
          className="form-select custom-form-select"
          value={menuId}
          disabled={!!busy}
          onChange={(e) => setMenuId(e.target.value)}
        >
          <option value="">Select main menu</option>
          <option value="all">All main menus</option>

          {mainMenus.map((menu) => (
            <option key={menu.id} value={menu.id}>
              {menu.name}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-item">
        <label className="form-label">Department</label>

        <select
          className="form-select custom-form-select"
          value={departmentId}
          disabled={!!busy}
          onChange={(e) => setDepartmentId(e.target.value)}
        >
          <option value="all">All Department</option>

          {departments.map((dept) => (
            <option key={dept.id} value={dept.id}>
              {dept.name}
            </option>
          ))}
        </select>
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
