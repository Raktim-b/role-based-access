import { useEffect, useRef } from "react";
import { Eye } from "lucide-react";
import { Popover } from "bootstrap";

const LatestChangeIndicator = ({ log }) => {
  const indicatorRef = useRef(null);

  useEffect(() => {
    if (!indicatorRef.current || !log) return;

    const content = [
      `Changed by: ${log.username}`,
      `Department: ${log.departmentName}`,
      `Permission: ${log.oldValue ? "Yes" : "No"} → ${
        log.newValue ? "Yes" : "No"
      }`,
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

    return () => popover.dispose();
  }, [log]);

  if (!log) return null;

  return (
    <button
      ref={indicatorRef}
      type="button"
      className="permission-eye-btn"
      aria-label="View latest permission change"
    >
      <Eye size={15} />
    </button>
  );
};

export default LatestChangeIndicator;
