import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

type EmptyStateProps = {
  icon?: IconName;
  title: string;
  text?: ReactNode;
  /** Usually one button: the next thing the person can do. */
  action?: ReactNode;
  /** "error" tints the icon red, for failed loads. */
  tone?: "neutral" | "error";
};

/** Centred message for "nothing here yet", "no matches" and failed loads. */
export function EmptyState({
  icon = "info",
  title,
  text,
  action,
  tone = "neutral",
}: EmptyStateProps) {
  return (
    <div className="cms-empty" role={tone === "error" ? "alert" : undefined}>
      <span
        className={`cms-empty-icon ${
          tone === "error" ? "bg-cms-danger-soft text-cms-danger" : ""
        }`}
      >
        <Icon name={icon} size={20} />
      </span>
      <p className="cms-empty-title">{title}</p>
      {text && <p className="cms-empty-text">{text}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
