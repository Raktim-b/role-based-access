import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X, UserRound } from "lucide-react";
import api from "../../service/api";

const MenuUserModal = ({ menu, mode, onClose, onUsersChanged }) => {
  const isAdd = mode === "add";

  const [name, setName] = useState("");
  const [users, setUsers] = useState([]);
  const [busy, setBusy] = useState(!isAdd);
  const [error, setError] = useState("");

  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    const fetchUsers = async () => {
      try {
        const res = await api.get(`/menu-user/${menu.id}`);

        setUsers(res.data.data);
      } catch (error) {
        setError("Failed to fetch users");
      } finally {
        setBusy(false);
      }
    };

    dialog.showModal();

    if (!isAdd) {
      fetchUsers();
    }

    return () => dialog.close();
  }, [menu.id, isAdd]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) return;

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

    // Close modal after successfully adding user
    onClose();

    // Refresh menu tree
    try {
      await onUsersChanged?.();
    } catch (error) {
      console.error("User added, but failed to refresh menus", error);
    }
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      className="menu-user-dialog"
      aria-labelledby="menu-user-title"
      onCancel={(e) => {
        e.preventDefault();

        if (!(isAdd && busy)) onClose();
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
          disabled={isAdd && busy}
          aria-label="Close modal"
        >
          <X size={20} />
        </button>
      </div>

      {/* Modal body */}
      <div className="menu-user-body">
        {error && <p className="text-danger">{error}</p>}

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
            {busy ? (
              <p className="text-secondary">Loading users...</p>
            ) : users.length ? (
              users.map((user) => (
                <div className="menu-user-item" key={user.id}>
                  <UserRound size={18} />

                  <span>{user.name}</span>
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
