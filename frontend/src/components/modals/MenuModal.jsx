import { useState } from "react";
import Modal from "react-bootstrap/Modal";
import api from "../../service/api";

const MenuModal = ({ action, menu, mainMenus, onClose, onSaved }) => {
  const isEdit = action === "edit";

  const editingMenu = isEdit ? menu : null;

  const [form, setForm] = useState({
    name: editingMenu?.name ?? "",
    parentId: isEdit ? (menu.parentId ?? "") : (menu?.id ?? ""),
    sortOrder: editingMenu?.sortOrder ?? 1,
  });

  const [saving, setSaving] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Get possible parent menus
  const subMenus = mainMenus.flatMap((item) => item.children);

  const childMenus = subMenus.flatMap((item) => item.children);

  // Get descendants of the menu being edited
  const children = editingMenu?.children ?? [];

  const grandchildren = children.flatMap((item) => item.children);

  const greatGrandchildren = grandchildren.flatMap((item) => item.children);

  const descendants = [...children, ...grandchildren, ...greatGrandchildren];

  const parentMenus = (
    greatGrandchildren.length
      ? []
      : grandchildren.length
        ? mainMenus
        : children.length
          ? [...mainMenus, ...subMenus]
          : [...mainMenus, ...subMenus, ...childMenus]
  ).filter(
    (item) =>
      item.id !== editingMenu?.id &&
      !descendants.some((child) => child.id === item.id),
  );

  // Add or update menu
  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = {
      name: form.name,
      parentId: form.parentId === "" ? null : Number(form.parentId),
      sortOrder: Number(form.sortOrder),
      isPermissionTarget: true,
    };

    setSaving(true);

    try {
      if (isEdit) {
        await api.put(`/menu/${menu.id}`, data);
      } else {
        await api.post("/menu", data);
      }

      await onSaved();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save menu");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal show centered onHide={() => !saving && onClose()}>
      <form onSubmit={handleSubmit}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title>{isEdit ? "Edit Menu" : "Add Menu"}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="mb-3">
            <label className="form-label">Menu name</label>

            <input
              type="text"
              className="form-control"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Parent menu</label>

            <select
              className="form-select"
              name="parentId"
              value={form.parentId}
              onChange={handleChange}
            >
              <option value="">No parent (Main menu)</option>

              {parentMenus.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Sort order</label>

            <input
              type="number"
              className="form-control"
              name="sortOrder"
              value={form.sortOrder}
              onChange={handleChange}
              required
            />
          </div>
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn save-access-btn"
            disabled={saving}
          >
            {saving ? "Saving..." : isEdit ? "Update Menu" : "Add Menu"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
};

export default MenuModal;
