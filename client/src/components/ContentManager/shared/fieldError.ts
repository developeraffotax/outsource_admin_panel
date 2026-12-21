function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Reads the message for a dotted field path out of react-hook-form's errors. */
export function getFieldErrorMessage(
  errors: unknown,
  path: string,
): string | null {
  const node = path.split(".").reduce<unknown>((current, segment) => {
    if (!isRecord(current)) return undefined;
    return current[segment];
  }, errors);

  if (!isRecord(node)) return null;

  const { message } = node;
  return typeof message === "string" && message.trim().length > 0
    ? message
    : null;
}
