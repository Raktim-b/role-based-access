import { useState, forwardRef, useImperativeHandle } from "react";
import PermissionAuditModal from "./PermissionAuditModal";

const PermissionAuditHost = forwardRef(
  ({ departmentId, departmentName }, ref) => {
    const [audit, setAudit] = useState(null);

    useImperativeHandle(ref, () => ({
      open: (data) => setAudit(data),
    }));

    if (!audit) return null;

    return (
      <PermissionAuditModal
        key={`${audit.menu.id}-${audit.role.id}-${departmentId}`}
        menu={audit.menu}
        role={audit.role}
        departmentId={departmentId}
        departmentName={departmentName}
        onClose={() => setAudit(null)}
      />
    );
  },
);

export default PermissionAuditHost;
