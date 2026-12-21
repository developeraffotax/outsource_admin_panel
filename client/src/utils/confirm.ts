// Promise-based confirmation, rendered by <ConfirmDialog /> (mounted once in
// AdminLayout). Use it instead of window.confirm:
//
//   if (await confirm({ title: "Delete this user?", tone: "danger" })) { … }

export type ConfirmOptions = {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** "danger" styles the confirm button as destructive. */
  tone?: "default" | "danger";
};

export type PendingConfirm = ConfirmOptions & {
  resolve: (confirmed: boolean) => void;
};

let pending: PendingConfirm | null = null;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

export const confirmStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => pending,
};

export function confirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    // Only one dialog at a time: a newer request cancels the one before it.
    pending?.resolve(false);
    pending = { ...options, resolve };
    emit();
  });
}

export function settleConfirm(confirmed: boolean) {
  if (!pending) return;
  const { resolve } = pending;
  pending = null;
  emit();
  resolve(confirmed);
}
