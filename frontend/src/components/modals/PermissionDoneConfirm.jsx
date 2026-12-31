import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { CircleCheck } from "lucide-react";

const PermissionDoneConfirm = ({ details, onClose, onConfirm }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => dialog.close();
  }, []);

  return createPortal(
    <dialog
      ref={dialogRef}
      className="permission-done-dialog"
      aria-labelledby="done-confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="done-confirm-header">
        <CircleCheck size={28} color="#198754" />

        <h5 id="done-confirm-title" className="mb-0">
          Confirm implementation
        </h5>
      </div>

      <div className="done-confirm-body">
        <p>Have you implemented this permission on the main website?</p>

        <div>
          Menu: <strong>{details.menuName}</strong>
        </div>
        <div>
          Role: <strong>{details.roleName}</strong>
        </div>
        <div>
          Department: <strong>{details.departmentName}</strong>
        </div>
      </div>

      <div className="done-confirm-footer">
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={onClose}
          autoFocus
        >
          No
        </button>

        <button type="button" className="btn btn-success" onClick={onConfirm}>
          Yes
        </button>
      </div>
    </dialog>,
    document.body,
  );
};

export default PermissionDoneConfirm;
