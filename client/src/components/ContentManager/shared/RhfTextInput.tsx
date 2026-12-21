import { useId, type ReactNode } from "react";
import type {
  FieldErrors,
  FieldValues,
  UseFormRegister,
  FieldPath,
  RegisterOptions,
} from "react-hook-form";
import RhfFieldError from "./RhfFieldError";
import { getFieldErrorMessage } from "./fieldError";

type RhfTextInputProps<TFieldValues extends FieldValues> = {
  label?: string;
  /** Short help text under the field: say what it is for or where it shows. */
  hint?: ReactNode;
  placeholder?: string;
  path: string;
  register: UseFormRegister<TFieldValues>;
  errors?: FieldErrors<TFieldValues>;
  /** Symbol shown inside the field on the left, e.g. "£". */
  prefix?: ReactNode;
  /** Classes for the wrapper, e.g. "md:col-span-2" inside a field grid. */
  containerClassName?: string;
  className?: string;
  labelClassName?: string;
  errorClassName?: string;
  registerOptions?: RegisterOptions<TFieldValues, FieldPath<TFieldValues>>;
  type?: "text" | "email" | "number" | "url" | "tel" | "password";
  autoComplete?: string;
  inputMode?: "text" | "decimal" | "numeric" | "tel" | "email" | "url";
};

const RhfTextInput = <TFieldValues extends FieldValues>({
  label,
  hint,
  placeholder,
  path,
  register,
  errors,
  prefix,
  containerClassName,
  className = "cms-input",
  labelClassName = "cms-label",
  errorClassName,
  registerOptions,
  type = "text",
  autoComplete,
  inputMode,
}: RhfTextInputProps<TFieldValues>) => {
  const id = useId();
  const hasError = getFieldErrorMessage(errors, path) !== null;
  const describedBy =
    [hasError ? `${id}-error` : null, hint ? `${id}-hint` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const input = (
    <input
      id={id}
      type={type}
      placeholder={placeholder}
      autoComplete={autoComplete}
      inputMode={inputMode}
      className={className}
      aria-invalid={hasError || undefined}
      aria-describedby={describedBy}
      {...register(path as FieldPath<TFieldValues>, registerOptions)}
    />
  );

  return (
    <div className={containerClassName}>
      {label && (
        <label htmlFor={id} className={labelClassName}>
          {label}
        </label>
      )}
      {prefix ? (
        <div className="cms-input-affix">
          <span className="cms-input-prefix" aria-hidden="true">
            {prefix}
          </span>
          {input}
        </div>
      ) : (
        input
      )}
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

export default RhfTextInput;
