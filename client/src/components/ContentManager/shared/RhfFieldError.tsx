import type { FieldErrors, FieldValues } from "react-hook-form";
import { getFieldErrorMessage } from "./fieldError";

type RhfFieldErrorProps<TFieldValues extends FieldValues> = {
  errors?: FieldErrors<TFieldValues>;
  path: string;
  /** Lets the input point at this message with `aria-describedby`. */
  id?: string;
  className?: string;
};

const RhfFieldError = <TFieldValues extends FieldValues>({
  errors,
  path,
  id,
  className = "cms-field-error",
}: RhfFieldErrorProps<TFieldValues>) => {
  const message = getFieldErrorMessage(errors, path);
  if (!message) return null;

  return (
    <p id={id} className={className} role="alert">
      {message}
    </p>
  );
};

export default RhfFieldError;
