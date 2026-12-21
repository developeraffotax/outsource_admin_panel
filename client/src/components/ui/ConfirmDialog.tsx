import { useEffect, useRef, useSyncExternalStore } from "react";
import { confirmStore, settleConfirm } from "../../utils/confirm";
import { Icon } from "./Icon";

/** Host for `confirm()` from utils/confirm. Mount once per screen. */
export function ConfirmDialog() {
  const pending = useSyncExternalStore(
    confirmStore.subscribe,
    confirmStore.getSnapshot,
  );
  const dialogRef = useRef<HTMLDialogElement>(null);

  // The native <dialog> gives us the focus trap, Escape and the backdrop.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (pending && !dialog.open) dialog.showModal();
    if (!pending && dialog.open) dialog.close();
  }, [pending]);

  const isDanger = pending?.tone === "danger";

  return (
    <dialog
      ref={dialogRef}
      className="cms-dialog"
      aria-labelledby="cms-confirm-title"
      // Fires for Escape as well as for our own close() calls.
      onClose={() => settleConfirm(false)}
      onClick={(event) => {
        // A click on the backdrop lands on the <dialog> element itself.
        if (event.target === dialogRef.current) settleConfirm(false);
      }}
    >
      {pending && (
        <>
          <div className="flex items-start gap-3.5 p-5">
            <span
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-md ${
                isDanger
                  ? "bg-cms-danger-soft text-cms-danger"
                  : "bg-cms-primary-soft text-cms-primary"
              }`}
            >
              <Icon name={isDanger ? "alert" : "help"} size={18} />
            </span>
            <div className="min-w-0 pt-1.5">
              <h2
                id="cms-confirm-title"
                className="m-0 text-[0.9375rem] font-semibold text-cms-text"
              >
                {pending.title}
              </h2>
              {pending.message && (
                <p className="mt-1.5 mb-0 text-sm text-cms-text-muted">
                  {pending.message}
                </p>
              )}
            </div>
          </div>

          {/* Cancel comes first so it takes the dialog's initial focus: a stray
              Enter never confirms a destructive action. */}
          <div className="cms-dialog-footer">
            <button
              type="button"
              className="cms-btn-secondary"
              onClick={() => settleConfirm(false)}
            >
              {pending.cancelLabel ?? "Cancel"}
            </button>
            <button
              type="button"
              className={isDanger ? "cms-btn-danger-solid" : "cms-btn-primary"}
              onClick={() => settleConfirm(true)}
            >
              {pending.confirmLabel ?? "Confirm"}
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
