import { useState, useEffect, useRef } from "react";
import { History, X } from "lucide-react";
import api from "../../service/api";

const PermissionAuditModal = ({
  menu,
  role,
  departmentId,
  departmentName,
  onClose,
}) => {
  const dialogRef = useRef(null);

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  // Open modal
  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    dialog.showModal();

    return () => dialog.close();
  }, []);

  // Fetch permission history
  useEffect(() => {
    const controller = new AbortController();

    const fetchHistory = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await api.get("/permission/audit", {
          params: {
            menuId: menu.id,
            roleId: role.id,
            departmentId,
            page,
          },
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setLogs(res.data.data);
          setHasMore(res.data.hasMore);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError("Failed to fetch permission history");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchHistory();

    return () => controller.abort();
  }, [menu.id, role.id, departmentId, page]);

  return (
    <dialog
      ref={dialogRef}
      className="permission-audit-modal"
      aria-labelledby="audit-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {/* Modal header */}
      <div className="audit-modal-header">
        <h5 id="audit-title">
          <History size={20} />
          Permission History
        </h5>

        <button
          type="button"
          className="audit-close-btn"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={20} />
        </button>
      </div>

      {/* Selected permission details */}
      <div className="audit-details">
        <div>
          <strong>Menu:</strong> {menu.name}
        </div>

        <div>
          <strong>Role:</strong> {role.name}
        </div>

        <div>
          <strong>Department:</strong> {departmentName}
        </div>
      </div>

      {/* Modal body */}
      <div className="audit-modal-body">
        {loading ? (
          <div className="text-center p-4">
            <div className="spinner-border spinner-border-sm" />
            <p className="mt-2 mb-0">Loading history...</p>
          </div>
        ) : error ? (
          <p className="text-danger text-center p-3">{error}</p>
        ) : logs.length === 0 ? (
          <div className="audit-empty">
            <History size={32} />
            <p>No permission history found.</p>
          </div>
        ) : (
          <table className="audit-table">
            <thead>
              <tr>
                <th>Changed By</th>
                <th>Department</th>
                <th>Previous</th>
                <th>New</th>
                <th>Date & Time</th>
              </tr>
            </thead>

            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{log.username}</td>

                  <td>{log.departmentName}</td>

                  <td>
                    <span className={log.oldValue ? "audit-yes" : "audit-no"}>
                      {log.oldValue ? "Yes" : "No"}
                    </span>
                  </td>

                  <td>
                    <span className={log.newValue ? "audit-yes" : "audit-no"}>
                      {log.newValue ? "Yes" : "No"}
                    </span>
                  </td>

                  <td>{new Date(log.createdAt).toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal footer */}
      <div className="audit-modal-footer">
        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            disabled={page === 1 || loading}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>

          <span>Page {page}</span>

          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            disabled={!hasMore || loading || !!error}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>

        <button type="button" className="btn audit-modal-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </dialog>
  );
};

export default PermissionAuditModal;
