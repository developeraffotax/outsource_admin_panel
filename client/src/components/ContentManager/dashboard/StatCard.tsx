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

/**
 * Headline-number tile shared by the Dashboard, Analytics and Orders pages.
 * Tiles sit side by side inside a `.cms-stat-grid`, which draws the frame and
 * the hairlines between them.
 */
export default function StatCard({ title, value, icon, children }: Props) {
  return (
    <div className="cms-stat">
      <div className="flex items-center justify-between gap-3">
        <p className="cms-stat-label">{title}</p>
        <Icon name={icon} size={16} className="shrink-0 text-cms-text-subtle" />
      </div>

      {value === undefined ? (
        <div className="cms-skeleton mt-2 h-8 w-24" aria-hidden="true" />
      ) : (
        <p className="cms-stat-value">{value}</p>
      )}

      {children && <div className="mt-2 space-y-1">{children}</div>}
    </div>
  );
}
