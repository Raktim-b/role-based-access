import { useEffect, useRef } from "react";
import { Popover } from "bootstrap";
import { Users } from "lucide-react";

const MenuUserAuditIndicator = ({ log, menuName, onClick }) => {
  const indicatorRef = useRef(null);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!log || !indicatorRef.current) return;

    const actionLabels = {
      ADD: "User added",
      EDIT: "User edited",
      DELETE: "User deleted",
    };

    const details =
      log.action === "EDIT"
        ? `${log.oldName} → ${log.newName}`
        : log.newName || log.oldName;

    const content = [
      `Changed by: ${log.actorName}`,
      `Action: ${actionLabels[log.action]}`,
      `User: ${details}`,
      new Date(log.createdAt).toLocaleString("en-IN"),
    ].join("\n");

    const popover = new Popover(indicatorRef.current, {
      title: "Latest change",
      content,
      trigger: "hover focus",
      placement: "top",
      container: "body",
      customClass: "latest-change-popover",
      html: false,
    });

    popoverRef.current = popover;

    return () => {
      popover.dispose();
      popoverRef.current = null;
    };
  }, [log]);

  return (
    <button
      ref={indicatorRef}
      type="button"
      className={`menu-user-action user-list-audit-btn ${
        log ? `has-user-audit audit-${log.action.toLowerCase()}` : ""
      }`}
      title={!log ? "View users" : undefined}
      aria-label={`View users of ${menuName}`}
      onClick={() => {
        popoverRef.current?.hide();
        onClick();
      }}
    >
      <Users size={15} />
    </button>
  );
};

export default MenuUserAuditIndicator;
