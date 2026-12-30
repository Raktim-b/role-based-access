import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { X, UserPlus, Pencil, Trash2 } from "lucide-react";
import api from "../../service/api";

const MenuUserAuditModal = ({ menu, onClose }) => {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  const dialogRef = useRef(null);
  const requestRef = useRef(null);

  const actionDetails = {
    ADD: {
      label: "User added",
      Icon: UserPlus,
      className: "text-success",
    },
    EDIT: {
      label: "User edited",
      Icon: Pencil,
      className: "text-warning",
    },
    DELETE: {
      label: "User deleted",
      Icon: Trash2,
      className: "text-danger",
    },
  };

  // Fetch audit history
  const fetchHistory = useCallback(
    async (nextPage) => {
      requestRef.current?.abort();

      const controller = new AbortController();
      requestRef.current = controller;

      setBusy(true);
      setError("");

      try {
        const res = await api.get("/menu-user/audit/history", {
          params: {
            menuId: menu.id,
            page: nextPage,
          },
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        const records = res.data.data;

        setLogs((prev) =>
          nextPage === 1
            ? records
            : [
                ...prev,
                ...records.filter(
                  (record) => !prev.some((item) => item.id === record.id),
                ),
              ],
        );

        setHasMore(res.data.hasMore);
        setPage(nextPage);
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(
            error.response?.data?.message || "Failed to fetch user history",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setBusy(false);
        }
      }
    },
    [menu.id],
  );

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    fetchHistory(1);

    return () => {
      requestRef.current?.abort();
      dialog.close();
    };
  }, [fetchHistory]);

  return createPortal(
    <dialog
      ref={dialogRef}
      className="menu-user-dialog menu-user-audit-dialog"
      aria-labelledby="menu-user-audit-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {/* Header */}
      <div className="menu-user-header">
        <div>
          <h5 id="menu-user-audit-title">User Assignment History</h5>

          <p>{menu.name}</p>
        </div>

        <button
          type="button"
          className="menu-user-close"
          aria-label="Close history"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>

      {/* Body */}
      <div className="menu-user-body">
        {error && (
          <p className="text-danger" role="alert">
            {error}
          </p>
        )}

        <div className="menu-user-audit-list">
          {logs.map((log) => {
            const { label, Icon, className } = actionDetails[log.action];

            return (
              <div className="menu-user-audit-item" key={log.id}>
                <div className={`menu-user-audit-icon ${className}`}>
                  <Icon size={18} />
                </div>

                <div className="menu-user-audit-content">
                  <div className={`fw-semibold ${className}`}>{label}</div>

                  {log.action === "EDIT" ? (
                    <div className="menu-user-audit-names">
                      <del>{log.oldName}</del>

                      <span>→</span>

                      <strong>{log.newName}</strong>
                    </div>
                  ) : (
                    <div className="menu-user-audit-names">
                      {log.newName || log.oldName}
                    </div>
                  )}

                  <div className="menu-user-audit-time">
                    Changed by <strong>{log.actorName}</strong>
                    <span> · </span>
                    {new Date(log.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
            );
          })}

          {!busy && !error && logs.length === 0 && (
            <p className="text-center text-secondary">No user history found.</p>
          )}
        </div>

        {busy && (
          <p className="text-center text-secondary mt-3">Loading history...</p>
        )}

        {!busy && (hasMore || error) && (
          <button
            type="button"
            className="btn btn-outline-secondary w-100 mt-3"
            onClick={() => fetchHistory(page + 1)}
          >
            {error ? "Retry" : "Load more"}
          </button>
        )}
      </div>
    </dialog>,
    document.body,
  );
};

export default MenuUserAuditModal;
