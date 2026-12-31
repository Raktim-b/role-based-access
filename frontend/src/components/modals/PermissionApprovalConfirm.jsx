import { useEffect, useRef } from "react";
import { X } from "lucide-react";

const PermissionApprovalConfirm = ({
  menuName,
  roleName,
  departmentName,
  onConfirm,
  onClose,
}) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="permission-approval-dialog"
      aria-labelledby="approval-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {/* Header */}
      <div className="approval-dialog-header">
        <h5 id="approval-dialog-title" className="mb-0">
          Confirm approval
        </h5>

        <button
          type="button"
          className="approval-dialog-close"
          aria-label="Close confirmation"
          onClick={onClose}
        >
          <X size={18} />
        </button>
      </div>

      {/* Body */}
      <div className="approval-dialog-body">
        <p className="mb-3">
          Are you sure you want to approve this implementation?
        </p>

        <div className="approval-permission-details">
          <div>
            <span>Menu</span>
            <strong>{menuName}</strong>
          </div>

          <div>
            <span>Role</span>
            <strong>{roleName}</strong>
          </div>

          <div>
            <span>Department</span>
            <strong>{departmentName}</strong>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="approval-dialog-footer">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={onClose}
          autoFocus
        >
          No
        </button>

        <button
          type="button"
          className="btn btn-success btn-sm"
          onClick={onConfirm}
        >
          Yes, approve
        </button>
      </div>
    </dialog>
  );
};

export default PermissionApprovalConfirm;
