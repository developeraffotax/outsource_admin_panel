// Tiny toast store. Call `toast.success(...)` / `toast.error(...)` from
// anywhere; <Toaster /> (mounted once in AdminLayout and on the login page)
// renders whatever is in the queue.

export type ToastTone = "success" | "error" | "info";

export type ToastItem = {
  id: number;
  tone: ToastTone;
  message: string;
};

const MAX_VISIBLE = 4;
const SUCCESS_MS = 4000;
// Errors stay longer: they usually need reading, not just noticing.
const ERROR_MS = 8000;

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

export const toastStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => items,
};

export function dismissToast(id: number) {
  if (!items.some((item) => item.id === id)) return;
  items = items.filter((item) => item.id !== id);
  emit();
}

function show(tone: ToastTone, message: string, durationMs: number) {
  const id = nextId++;
  items = [...items, { id, tone, message }].slice(-MAX_VISIBLE);
  emit();
  window.setTimeout(() => dismissToast(id), durationMs);
  return id;
}

export const toast = {
  success: (message: string) => show("success", message, SUCCESS_MS),
  error: (message: string) => show("error", message, ERROR_MS),
  info: (message: string) => show("info", message, SUCCESS_MS),
};
