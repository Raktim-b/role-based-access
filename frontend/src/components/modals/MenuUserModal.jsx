import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X, UserRound, Pencil, Trash2, Check } from "lucide-react";
import api from "../../service/api";

const MenuUserModal = ({ menu, mode, onClose, onUsersChanged }) => {
  const isAdd = mode === "add";

  const [name, setName] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(!isAdd);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Edit states
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");

  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    let cancelled = false;

    const fetchUsers = async () => {
      setLoading(true);

      try {
        const res = await api.get(`/menu-user/${menu.id}`);

        if (!cancelled) {
          setUsers(res.data.data);
        }
      } catch (error) {
        if (!cancelled) {
          setError("Failed to fetch users");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    dialog.showModal();

    if (!isAdd) {
      fetchUsers();
    }

    return () => {
      cancelled = true;
      dialog.close();
    };
  }, [menu.id, isAdd]);

  // Refresh menu tree
  const refreshMenus = async () => {
    try {
      await onUsersChanged?.();
    } catch (error) {
      console.error("Failed to refresh menus", error);
    }
  };

  // Add user
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (busy || !name.trim()) return;

    setBusy(true);
    setError("");

    try {
      await api.post(`/menu-user/${menu.id}`, {
        name: name.trim(),
      });
    } catch (error) {
      setError(error.response?.data?.message || "Failed to add user");
      setBusy(false);
      return;
    }

    onClose();

    await refreshMenus();
  };

  // Start editing
  const handleEdit = (user) => {
    setEditingId(user.id);
    setEditName(user.name);
    setError("");
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setError("");
  };

  // Update user
  const handleUpdate = async (e, userId) => {
    e.preventDefault();

    if (busy || !editName.trim()) return;

    setBusy(true);
    setError("");

    try {
      const res = await api.put(`/menu-user/${menu.id}/${userId}`, {
        name: editName.trim(),
      });

      // Update user in local state
      setUsers((prev) =>
        prev
          .map((user) =>
            user.id === userId ? { ...user, ...res.data.data } : user,
          )
          .sort((a, b) => a.name.localeCompare(b.name)),
      );

      handleCancelEdit();

      await refreshMenus();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to update user");
    } finally {
      setBusy(false);
    }
  };

  // Delete user
  const handleDelete = async (user) => {
    if (busy) return;

    const confirmed = window.confirm(
      `Are you sure you want to remove "${user.name}"?`,
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");

    try {
      await api.delete(`/menu-user/${menu.id}/${user.id}`);

      // Remove deleted user from local state
      setUsers((prev) => prev.filter((item) => item.id !== user.id));

      if (editingId === user.id) {
        handleCancelEdit();
      }

      await refreshMenus();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to delete user");
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      className="menu-user-dialog"
      aria-labelledby="menu-user-title"
      onCancel={(e) => {
        e.preventDefault();

        if (!busy) onClose();
      }}
    >
      {/* Modal header */}
      <div className="menu-user-header">
        <div>
          <h5 id="menu-user-title">{isAdd ? "Add User" : "Assigned Users"}</h5>

          <p>{menu.name}</p>
        </div>

        <button
          type="button"
          className="menu-user-close"
          onClick={onClose}
          disabled={busy}
          aria-label="Close modal"
        >
          <X size={20} />
        </button>
      </div>

      {/* Modal body */}
      <div className="menu-user-body">
        {error && (
          <p className="text-danger" role="alert">
            {error}
          </p>
        )}

        {isAdd ? (
          <form onSubmit={handleSubmit}>
            <label className="form-label">User name</label>

            <textarea
              className="form-control"
              rows={3}
              placeholder="Enter user name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={255}
              disabled={busy}
              required
            />

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onClose}
                disabled={busy}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn menu-user-save"
                disabled={busy || !name.trim()}
              >
                {busy ? "Adding..." : "Add User"}
              </button>
            </div>
          </form>
        ) : (
          <div className="menu-user-list">
            {loading ? (
              <p className="text-secondary">Loading users...</p>
            ) : users.length ? (
              users.map((user) => (
                <div className="menu-user-item" key={user.id}>
                  <UserRound size={18} className="flex-shrink-0" />

                  {editingId === user.id ? (
                    /* Edit mode */
                    <form
                      className="menu-user-edit-form"
                      onSubmit={(e) => handleUpdate(e, user.id)}
                    >
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        maxLength={255}
                        disabled={busy}
                        aria-label="Edit user name"
                        autoFocus
                        required
                      />

                      <button
                        type="submit"
                        className="menu-user-action text-success"
                        disabled={busy || !editName.trim()}
                        title="Save"
                        aria-label="Save user name"
                      >
                        <Check size={18} />
                      </button>

                      <button
                        type="button"
                        className="menu-user-action text-secondary"
                        onClick={handleCancelEdit}
                        disabled={busy}
                        title="Cancel"
                        aria-label="Cancel editing"
                      >
                        <X size={18} />
                      </button>
                    </form>
                  ) : (
                    /* Normal mode */
                    <>
                      <span className="menu-user-name">{user.name}</span>

                      <div className="menu-user-actions">
                        <button
                          type="button"
                          className="menu-user-action"
                          onClick={() => handleEdit(user)}
                          disabled={busy}
                          title="Edit user"
                          aria-label={`Edit ${user.name}`}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className="menu-user-action text-danger"
                          onClick={() => handleDelete(user)}
                          disabled={busy}
                          title="Delete user"
                          aria-label={`Delete ${user.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            ) : (
              !error && (
                <p className="text-secondary text-center mb-0">
                  No users added yet.
                </p>
              )
            )}
          </div>
        )}
      </div>
    </dialog>,
    document.body,
  );
};

export default MenuUserModal;
