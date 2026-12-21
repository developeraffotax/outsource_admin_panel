import { useId, type ReactNode } from "react";
import type {
  FieldErrors,
  FieldValues,
  UseFormRegister,
  FieldPath,
} from "react-hook-form";
import RhfFieldError from "./RhfFieldError";
import { getFieldErrorMessage } from "./fieldError";

type RhfTextareaProps<TFieldValues extends FieldValues> = {
  label?: string;
  /** Short help text under the field: say what it is for or where it shows. */
  hint?: ReactNode;
  placeholder?: string;
  path: string;
  register: UseFormRegister<TFieldValues>;
  errors?: FieldErrors<TFieldValues>;
  rows?: number;
  /** Classes for the wrapper, e.g. "md:col-span-2" inside a field grid. */
  containerClassName?: string;
  className?: string;
  labelClassName?: string;
  errorClassName?: string;
};

const RhfTextarea = <TFieldValues extends FieldValues>({
  label,
  hint,
  placeholder,
  path,
  register,
  errors,
  rows = 3,
  containerClassName,
  className = "cms-input",
  labelClassName = "cms-label",
  errorClassName,
}: RhfTextareaProps<TFieldValues>) => {
  const id = useId();
  const hasError = getFieldErrorMessage(errors, path) !== null;
  const describedBy =
    [hasError ? `${id}-error` : null, hint ? `${id}-hint` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={containerClassName}>
      {label && (
        <label htmlFor={id} className={labelClassName}>
          {label}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        placeholder={placeholder}
        className={className}
        aria-invalid={hasError || undefined}
        aria-describedby={describedBy}
        {...register(path as FieldPath<TFieldValues>)}
      />
      {hint && !hasError && (
        <p id={`${id}-hint`} className="cms-hint">
          {hint}
        </p>
      )}
      <RhfFieldError
        id={`${id}-error`}
        errors={errors}
        path={path}
        className={errorClassName}
      />
    </div>
  );
};

export default RhfTextarea;
