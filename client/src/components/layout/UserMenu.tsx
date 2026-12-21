import { useEffect, useRef, useState } from "react";
import { WEBSITE_URL } from "../../config/site";
import { Icon } from "../ui/Icon";

type UserMenuProps = {
  email?: string;
  roleLabel: string;
  onSignOut: () => void;
};

/** Account button at the right of the top bar, with a small drop-down. */
export function UserMenu({ email, roleLabel, onSignOut }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close on a click anywhere else, or on Escape (focus returns to the button).
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        className="flex items-center gap-2 rounded-md border-0 bg-transparent py-1 pr-1.5 pl-1 text-left transition-colors hover:bg-cms-surface-soft"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="cms-user-menu"
      >
        <span className="cms-avatar" aria-hidden="true">
          {email?.charAt(0) ?? "?"}
        </span>
        <span className="sr-only">Account menu</span>
        <span className="hidden min-w-0 leading-tight lg:block">
          <span className="block max-w-48 truncate text-[0.8125rem] font-semibold text-cms-text">
            {email ?? "Signed in"}
          </span>
          <span className="block text-xs text-cms-text-subtle">{roleLabel}</span>
        </span>
        <Icon
          name="chevron-down"
          size={16}
          className={`text-cms-text-subtle transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div id="cms-user-menu" className="cms-menu">
          <div className="border-b border-cms-border px-3.5 py-3">
            <p className="m-0 text-xs text-cms-text-subtle">Signed in as</p>
            <p
              className="m-0 truncate text-sm font-semibold text-cms-text"
              title={email}
            >
              {email ?? "Unknown user"}
            </p>
            <p className="mt-2 mb-0">
              <span className="cms-badge cms-badge-primary">{roleLabel}</span>
            </p>
          </div>

          <a
            href={WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cms-menu-item"
            onClick={() => setOpen(false)}
          >
            <Icon name="external" size={16} className="text-cms-text-subtle" />
            View website
          </a>
          <button
            type="button"
            className="cms-menu-item"
            onClick={() => {
              setOpen(false);
              onSignOut();
            }}
          >
            <Icon name="logout" size={16} className="text-cms-text-subtle" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
