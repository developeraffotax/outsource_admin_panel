import { useId, type ReactNode } from "react";
import type {
  FieldErrors,
  FieldValues,
  UseFormRegister,
  FieldPath,
} from "react-hook-form";
import RhfFieldError from "./RhfFieldError";
import { getFieldErrorMessage } from "./fieldError";

type SelectOption = {
  label: string;
  value: string | number;
};

type RhfSelectProps<TFieldValues extends FieldValues> = {
  label?: string;
  /** Short help text under the field: say what it is for or where it shows. */
  hint?: ReactNode;
  placeholder?: string;
  path: string;
  register: UseFormRegister<TFieldValues>;
  errors?: FieldErrors<TFieldValues>;
  options: SelectOption[];
  /** Classes for the wrapper, e.g. "md:col-span-2" inside a field grid. */
  containerClassName?: string;
  className?: string;
  labelClassName?: string;
  errorClassName?: string;
};

const RhfSelect = <TFieldValues extends FieldValues>({
  label,
  hint,
  placeholder,
  path,
  register,
  errors,
  options,
  containerClassName,
  className = "cms-input",
  labelClassName = "cms-label",
  errorClassName,
}: RhfSelectProps<TFieldValues>) => {
  const id = useId();
  const hasError = getFieldErrorMessage(errors, path) !== null;

  return (
    <div className={containerClassName}>
      {label && (
        <label htmlFor={id} className={labelClassName}>
          {label}
        </label>
      )}
      <select
        id={id}
        className={className}
        aria-invalid={hasError || undefined}
        aria-describedby={hint && !hasError ? `${id}-hint` : undefined}
        {...register(path as FieldPath<TFieldValues>)}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && !hasError && (
        <p id={`${id}-hint`} className="cms-hint">
          {hint}
        </p>
      )}
      <RhfFieldError errors={errors} path={path} className={errorClassName} />
    </div>
  );
};

export default RhfSelect;
