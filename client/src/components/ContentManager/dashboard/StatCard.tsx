import type { ReactNode } from "react";
import { Icon, type IconName } from "../../ui/Icon";

interface Props {
  title: string;
  /** The headline number, already formatted. Leave out while it loads. */
  value?: string;
  icon: IconName;
  /** Lines under the value, usually a <ChangeLabel />. */
  children?: ReactNode;
}

/** Headline-number tile shared by the Dashboard, Analytics and Orders pages. */
export default function StatCard({ title, value, icon, children }: Props) {
  return (
    <div className="cms-card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="m-0 text-sm font-medium text-cms-text-muted">{title}</p>
        <span
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-cms-primary-soft text-cms-primary"
          aria-hidden="true"
        >
          <Icon name={icon} size={16} />
        </span>
      </div>

      {value === undefined ? (
        <div className="cms-skeleton mt-2 h-8 w-24" aria-hidden="true" />
      ) : (
        <p className="mt-1 mb-0 text-2xl font-semibold tracking-tight text-cms-text">
          {value}
        </p>
      )}

      {children && <div className="mt-1.5 space-y-0.5">{children}</div>}
    </div>
  );
}
