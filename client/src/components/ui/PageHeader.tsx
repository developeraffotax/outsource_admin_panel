import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  /** Buttons or links shown on the right (below the title on small screens). */
  actions?: ReactNode;
};

/** Title block at the top of every page. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="cms-page-header">
      <div className="min-w-0">
        <h1 className="cms-page-title">{title}</h1>
        {description && <p className="cms-page-subtitle">{description}</p>}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}
