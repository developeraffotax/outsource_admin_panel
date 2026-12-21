import { useRef, type MouseEvent, type ReactNode } from "react";
import { confirm } from "../../../utils/confirm";
import { Icon } from "../../ui/Icon";

type RepeaterProps = {
  /** Heading for the list, e.g. "Cards". The item count is added to it. */
  title: string;
  description?: ReactNode;
  count: number;
  /** Label of the add button, e.g. "Add card". */
  addLabel: string;
  onAdd: () => void;
  /** Shown instead of the list when there are no items. */
  emptyText?: string;
  /** <RepeaterItem> elements. */
  children: ReactNode;
};

/**
 * A list of repeatable items (cards, questions, steps…) backed by
 * react-hook-form's `useFieldArray`. Adding an item opens it, scrolls it into
 * view and focuses its first field.
 */
export function Repeater({
  title,
  description,
  count,
  addLabel,
  onAdd,
  emptyText = "Nothing here yet.",
  children,
}: RepeaterProps) {
  const listRef = useRef<HTMLDivElement>(null);

  const handleAdd = () => {
    onAdd();
    // The new item is in the DOM by the next frame (click updates flush first).
    requestAnimationFrame(() => {
      const items = listRef.current?.querySelectorAll<HTMLDetailsElement>(
        ":scope > details",
      );
      const added = items?.[items.length - 1];
      if (!added) return;
      added.open = true;
      added.scrollIntoView({ block: "nearest", behavior: "smooth" });
      added
        .querySelector<HTMLElement>(
          ".cms-item-body input:not([type='hidden']):not([type='file']), .cms-item-body textarea, .cms-item-body select",
        )
        ?.focus({ preventScroll: true });
    });
  };

  return (
    <div className="cms-subsection">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="cms-subsection-title">
            {title}
            <span className="cms-count bg-white">{count}</span>
          </h3>
          {description && (
            <p className="m-0 mt-0.5 text-xs text-cms-text-subtle">
              {description}
            </p>
          )}
        </div>
      </div>

      {count === 0 && (
        <p className="m-0 rounded-lg border border-dashed border-cms-border-strong bg-white px-4 py-5 text-center text-sm text-cms-text-subtle">
          {emptyText}
        </p>
      )}

      <div ref={listRef} className="space-y-2" hidden={count === 0}>
        {children}
      </div>

      <button
        type="button"
        className="cms-btn-secondary cms-btn-sm"
        onClick={handleAdd}
      >
        <Icon name="plus" size={14} />
        {addLabel}
      </button>
    </div>
  );
}

type RepeaterItemProps = {
  index: number;
  /** Live title for the row, usually the item's own heading field. */
  title?: string | null;
  /** Used while `title` is empty, e.g. "Card 2". */
  fallbackTitle: string;
  /** Omit to make the item non-removable. */
  onRemove?: () => void;
  /** What is being removed, lower case, for the confirmation: "card". */
  itemName?: string;
  children: ReactNode;
};

/** One collapsible row inside a <Repeater>. */
export function RepeaterItem({
  index,
  title,
  fallbackTitle,
  onRemove,
  itemName = "item",
  children,
}: RepeaterItemProps) {
  const trimmedTitle = title?.trim() ?? "";
  const shownTitle = trimmedTitle || fallbackTitle;

  const handleRemove = async (event: MouseEvent<HTMLButtonElement>) => {
    // The button sits inside <summary>: don't let the click toggle the row.
    event.preventDefault();
    event.stopPropagation();
    if (!onRemove) return;

    const confirmed = await confirm({
      title: `Remove this ${itemName}?`,
      message: `"${shownTitle}" will be removed from the page the next time you save.`,
      confirmLabel: `Remove ${itemName}`,
      tone: "danger",
    });
    if (confirmed) onRemove();
  };

  return (
    <details className="cms-item">
      <summary className="cms-item-summary">
        <span className="cms-item-index">{index + 1}</span>
        <span
          className={`cms-item-title ${trimmedTitle ? "" : "cms-item-title-empty"}`}
        >
          {shownTitle}
        </span>
        {onRemove && (
          <button
            type="button"
            className="cms-icon-btn cms-icon-btn-danger"
            onClick={handleRemove}
            aria-label={`Remove ${itemName}: ${shownTitle}`}
            title={`Remove ${itemName}`}
          >
            <Icon name="trash" size={16} />
          </button>
        )}
        <Icon name="chevron-down" size={18} className="cms-chevron mr-1" />
      </summary>
      <div className="cms-item-body">{children}</div>
    </details>
  );
}
