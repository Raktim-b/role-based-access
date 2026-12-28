import { useEffect, useRef } from "react";
import Popover from "bootstrap/js/dist/popover";

const LatestChangeIndicator = ({ log }) => {
  const buttonRef = useRef(null);

  useEffect(() => {
    const popover = new Popover(buttonRef.current, {
      trigger: "hover focus",
      placement: "top",
      container: "body",
      customClass: "latest-change-popover",
      animation: false,
      html: false,

      title: "Latest change",

      content: `
Changed by: ${log.username}
Department: ${log.departmentName}
Permission: ${log.oldValue ? "Yes" : "No"} → ${log.newValue ? "Yes" : "No"}
${new Date(log.createdAt).toLocaleString("en-IN")}
      `.trim(),
    });

    return () => popover.dispose();
  }, [log]);

  return (
    <button
      ref={buttonRef}
      type="button"
      className="latest-change-indicator"
      aria-label={`Latest permission change by ${log.username}`}
      onClick={(e) => e.currentTarget.focus()}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          Popover.getInstance(e.currentTarget)?.hide();
        }
      }}
    >
      <span
        className={`indicator-dot ${
          log.newValue ? "indicator-yes" : "indicator-no"
        }`}
      />
    </button>
  );
};

export default LatestChangeIndicator;
