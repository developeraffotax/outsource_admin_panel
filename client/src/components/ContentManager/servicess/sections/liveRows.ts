/**
 * The rows to render for a `useFieldArray` list.
 *
 * `watched` is the list's live form value. When the form is reset to content
 * that has no such list (a service saved before the list existed),
 * react-hook-form leaves the previous rows in `fields`. Rendering those would
 * re-register their inputs and write empty items back into the form, so they
 * are dropped until the list exists again.
 */
export const liveRows = <TRow>(fields: TRow[], watched: unknown): TRow[] =>
  Array.isArray(watched) ? fields : [];
