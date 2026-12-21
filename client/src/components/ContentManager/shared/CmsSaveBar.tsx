import { Icon } from "../../ui/Icon";

type CmsSaveBarProps = {
  saving: boolean;
  /** True while the form has edits that have not been saved. */
  dirty: boolean;
  /** Reverts the form to the last saved version. */
  onDiscard: () => void;
  submitLabel?: string;
};

/** Action bar fixed to the bottom of the window on every content editor. */
export function CmsSaveBar({
  saving,
  dirty,
  onDiscard,
  submitLabel = "Save changes",
}: CmsSaveBarProps) {
  let status = "No unsaved changes";
  if (saving) status = "Saving and publishing…";
  else if (dirty) status = "You have unsaved changes";

  return (
    <div className={`cms-save-bar ${dirty ? "cms-save-bar-dirty" : ""}`}>
      <div className="cms-save-bar-inner">
        <div className="cms-save-bar-content">
          <p
            className="m-0 flex items-center gap-2 text-sm font-medium text-cms-text-muted"
            role="status"
          >
            <span
              className={`cms-status-dot ${dirty ? "cms-status-dot-dirty" : ""}`}
              aria-hidden="true"
            />
            {status}
          </p>

          <div className="flex items-center gap-2">
            {dirty && !saving && (
              <button
                type="button"
                className="cms-btn-secondary"
                onClick={onDiscard}
              >
                <Icon name="undo" size={16} />
                Discard
              </button>
            )}
            <button
              type="submit"
              className="cms-btn-primary"
              disabled={saving}
              title="Save (Ctrl+S)"
            >
              {saving ? (
                <span className="cms-spinner" aria-hidden="true" />
              ) : (
                <Icon name="check" size={16} />
              )}
              {saving ? "Saving…" : submitLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
