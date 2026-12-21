import { useState, type ComponentProps } from "react";
import { Icon } from "./Icon";

type PasswordInputProps = Omit<ComponentProps<"input">, "type">;

/**
 * Password box with a show/hide button. Takes the same props as an <input>,
 * so it works with `{...register("password")}` or `value` + `onChange`.
 */
export function PasswordInput({ className = "", ...rest }: PasswordInputProps) {
  const [shown, setShown] = useState(false);

  return (
    <div className="relative">
      <input
        {...rest}
        type={shown ? "text" : "password"}
        className={`cms-input pr-10 ${className}`}
      />
      <button
        type="button"
        className="cms-icon-btn absolute inset-y-0 right-1 my-auto"
        onClick={() => setShown((current) => !current)}
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
      >
        <Icon name={shown ? "eye-off" : "eye"} size={18} />
      </button>
    </div>
  );
}
