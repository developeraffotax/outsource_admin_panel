import { confirm } from "./confirm";

// The app uses <BrowserRouter>, which has no navigation blocker, so the
// editor form raises this flag while it has unsaved edits and the sidebar
// asks before navigating away. Closing or reloading the tab is covered by a
// `beforeunload` listener in EditorForm.

let unsaved = false;

export const setUnsavedChanges = (value: boolean) => {
  unsaved = value;
};

/** Resolves true when it is fine to leave the current page. */
export async function confirmLeavePage(): Promise<boolean> {
  if (!unsaved) return true;

  const leave = await confirm({
    title: "Leave without saving?",
    message:
      "You have unsaved changes on this page. If you leave now, they will be lost.",
    confirmLabel: "Leave page",
    cancelLabel: "Keep editing",
    tone: "danger",
  });

  if (leave) unsaved = false;
  return leave;
}
