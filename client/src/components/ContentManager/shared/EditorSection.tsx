import type { ReactNode } from "react";
import { Icon } from "../../ui/Icon";

type EditorSectionProps = {
  title: string;
  /** One line saying which part of the page this section controls. */
  description?: ReactNode;
  /** Number shown next to the title, e.g. how many cards the section holds. */
  count?: number;
  defaultOpen?: boolean;
  children: ReactNode;
};

/**
 * A collapsible card for one part of a page. It is a native <details>, so the
 * fields inside stay mounted (and registered with the form) while collapsed.
 * `open` is only an initial value: after that the browser owns the state, which
 * is how EditorForm's "Expand all / Collapse all" can simply flip it.
 */
export function EditorSection({
  title,
  description,
  count,
  defaultOpen = false,
  children,
}: EditorSectionProps) {
  return (
    <details className="cms-section" open={defaultOpen} data-editor-section>
      <summary className="cms-section-summary">
        <div className="min-w-0 flex-1">
          <h2 className="cms-section-title">
            {title}
            {count !== undefined && <span className="cms-count">{count}</span>}
          </h2>
          {description && <p className="cms-section-desc">{description}</p>}
        </div>
        <Icon name="chevron-down" size={20} className="cms-chevron" />
      </summary>
      <div className="cms-section-body">{children}</div>
    </details>
  );
}
