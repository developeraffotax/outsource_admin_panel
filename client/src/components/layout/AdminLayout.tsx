import { Suspense, useEffect, useState, type MouseEvent } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import brandMark from "../../assets/FaviconWhite.svg";
import { WEBSITE_URL } from "../../config/site";
import {
  clearAuthSession,
  getCurrentUser,
  isCurrentUserAdmin,
} from "../../utils/auth";
import { confirmLeavePage } from "../../utils/unsavedChanges";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { Icon } from "../ui/Icon";
import { PageSkeleton } from "../ui/PageSkeleton";
import { Toaster } from "../ui/Toaster";
import { NAV_GROUPS, findNavItem } from "./navigation";

const Brand = () => (
  <div className="flex items-center gap-2.5">
    <img src={brandMark} alt="" className="h-7 w-auto" />
    <div className="leading-tight">
      <p className="m-0 text-sm font-semibold text-cms-text">
        Outsource Accountings
      </p>
      <p className="m-0 text-xs text-cms-text-subtle">Admin panel</p>
    </div>
  </div>
);

/**
 * Shell for every signed-in page: a fixed sidebar (a drawer below `md`) and
 * the routed page in <Outlet />. `.cms-admin-page` in index.css pads for the
 * sidebar and the mobile top bar, so change the widths in both places.
 */
export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const user = getCurrentUser();
  const isAdmin = isCurrentUserAdmin();
  const groups = NAV_GROUPS.filter((group) => isAdmin || !group.adminOnly);
  const currentItem = findNavItem(location.pathname);
  const pageTitle = currentItem?.label ?? "Admin";

  useEffect(() => {
    document.title = `${pageTitle} · Outsource Accountings Admin`;
  }, [pageTitle]);

  // Escape closes the mobile drawer.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  // Ask before leaving a page that has unsaved edits (see utils/unsavedChanges).
  const handleNavClick = async (
    event: MouseEvent<HTMLAnchorElement>,
    to: string,
  ) => {
    // Let the browser handle "open in new tab" and friends.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    setDrawerOpen(false);
    if (to === location.pathname) return;
    if (await confirmLeavePage()) navigate(to);
  };

  const handleSignOut = async () => {
    if (!(await confirmLeavePage())) return;
    clearAuthSession();
    navigate("/login", { replace: true });
  };

  return (
    <div className="cms-admin-page">
      <a
        href="#main-content"
        className="cms-btn-primary sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80]"
      >
        Skip to content
      </a>

      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center gap-2 border-b border-cms-border bg-white px-3 md:hidden">
        <button
          type="button"
          className="cms-icon-btn h-10 w-10"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
          aria-expanded={drawerOpen}
          aria-controls="cms-sidebar"
        >
          <Icon name="menu" size={20} />
        </button>
        <img src={brandMark} alt="" className="h-6 w-auto" />
        <span className="truncate text-sm font-semibold text-cms-text">
          {pageTitle}
        </span>
      </header>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 md:hidden"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id="cms-sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-64 flex-col border-r border-cms-border bg-white md:flex ${
          drawerOpen ? "cms-drawer-open flex shadow-xl" : "hidden"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-4">
          <Brand />
          <button
            type="button"
            className="cms-icon-btn md:hidden"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        <nav
          className="flex-1 overflow-y-auto px-3 pb-4"
          aria-label="Main navigation"
        >
          {groups.map((group) => (
            <div key={group.label}>
              <p className="cms-nav-group m-0">{group.label}</p>
              <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
                {group.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={(event) => handleNavClick(event, item.to)}
                      className={({ isActive }) =>
                        `cms-nav-link ${isActive ? "cms-nav-link-active" : ""}`
                      }
                    >
                      <Icon name={item.icon} size={18} className="shrink-0" />
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="shrink-0 space-y-1 border-t border-cms-border p-3">
          <a
            href={WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cms-nav-link"
          >
            <Icon name="external" size={18} className="shrink-0" />
            View website
          </a>

          <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
            <span
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-cms-primary-soft text-sm font-semibold text-cms-primary uppercase"
              aria-hidden="true"
            >
              {user?.email.charAt(0) ?? "?"}
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p
                className="m-0 truncate text-sm font-medium text-cms-text"
                title={user?.email}
              >
                {user?.email ?? "Signed in"}
              </p>
              <p className="m-0 text-xs text-cms-text-subtle">
                {isAdmin ? "Administrator" : "Editor"}
              </p>
            </div>
            <button
              type="button"
              className="cms-icon-btn"
              onClick={handleSignOut}
              aria-label="Sign out"
              title="Sign out"
            >
              <Icon name="logout" size={18} />
            </button>
          </div>
        </div>
      </aside>

      <main id="main-content" className="cms-admin-main" tabIndex={-1}>
        {/* Pages are lazy-loaded; keyed so each route shows its own fallback. */}
        <Suspense key={location.pathname} fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>

      <Toaster />
      <ConfirmDialog />
    </div>
  );
}
