import { useSyncExternalStore } from "react";
import { dismissToast, toastStore, type ToastTone } from "../../utils/toast";
import { Icon, type IconName } from "./Icon";

const TONE: Record<ToastTone, { icon: IconName; className: string }> = {
  success: { icon: "check-circle", className: "text-cms-success" },
  error: { icon: "alert", className: "text-cms-danger" },
  info: { icon: "info", className: "text-cms-primary" },
};

/** Renders the toast queue. Mount once per screen. */
export function Toaster() {
  const items = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.getSnapshot,
  );

  return (
    <div className="cms-toast-region" aria-live="polite" aria-atomic="false">
      {items.map((item) => {
        const tone = TONE[item.tone];
        return (
          <div
            key={item.id}
            className="cms-toast"
            role={item.tone === "error" ? "alert" : "status"}
          >
            <Icon
              name={tone.icon}
              size={18}
              className={`mt-0.5 shrink-0 ${tone.className}`}
            />
            <p className="m-0 min-w-0 flex-1 py-0.5 leading-snug wrap-break-word">
              {item.message}
            </p>
            <button
              type="button"
              className="cms-icon-btn -my-1 h-7 w-7"
              onClick={() => dismissToast(item.id)}
              aria-label="Dismiss notification"
            >
              <Icon name="x" size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
