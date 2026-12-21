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
import { NAV_GROUPS, findNavEntry } from "./navigation";
import { UserMenu } from "./UserMenu";

// Remembers whether the sidebar is collapsed to icons (desktop only).
const COLLAPSED_KEY = "cms-nav-collapsed";

const readCollapsed = (): boolean => {
  try {
    return window.localStorage.getItem(COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
};

const storeCollapsed = (collapsed: boolean) => {
  try {
    window.localStorage.setItem(COLLAPSED_KEY, collapsed ? "1" : "0");
  } catch {
    // Storage can be unavailable (private mode); the choice then lasts the visit.
  }
};

/**
 * Shell for every signed-in page: a dark navigation rail (a drawer below `md`,
 * collapsible to icons from `md` up), a white top bar with the breadcrumb and
 * the account menu, and the routed page in <Outlet />. `.cms-admin-page` in
 * index.css pads for the rail, so change the widths in both places.
 */
export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readCollapsed);

  const user = getCurrentUser();
  const isAdmin = isCurrentUserAdmin();
  const groups = NAV_GROUPS.filter((group) => isAdmin || !group.adminOnly);
  const current = findNavEntry(location.pathname);
  const pageTitle = current?.item.label ?? "Admin";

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

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    storeCollapsed(next);
  };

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

  // "Collapsed" only applies from `md` up: the drawer is always full width.
  const whenCollapsed = (classes: string) => (collapsed ? classes : "");

  return (
    <div className="cms-admin-page" data-nav={collapsed ? "collapsed" : "open"}>
      <a
        href="#main-content"
        className="cms-btn-primary sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80]"
      >
        Skip to content
      </a>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0c1425]/60 md:hidden"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id="cms-sidebar"
        className={`cms-sidebar fixed inset-y-0 left-0 z-50 w-64 flex-col md:flex ${whenCollapsed(
          "md:w-16",
        )} ${drawerOpen ? "cms-drawer-open flex shadow-2xl" : "hidden"}`}
      >
        <div
          className={`flex h-14 shrink-0 items-center justify-between gap-2 border-b border-cms-nav-border px-4 ${whenCollapsed(
            "md:justify-center md:px-0",
          )}`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-white">
              <img src={brandMark} alt="" className="w-5.5" />
            </span>
            <div className={`min-w-0 leading-tight ${whenCollapsed("md:hidden")}`}>
              <p className="m-0 truncate text-[0.8125rem] font-semibold text-white">
                Outsource Accountings
              </p>
              <p className="m-0 text-[0.6875rem] font-medium tracking-[0.04em] text-cms-nav-label uppercase">
                Admin console
              </p>
            </div>
          </div>
          <button
            type="button"
            className="cms-nav-icon-btn md:hidden"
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
              <p className={`cms-nav-group m-0 ${whenCollapsed("md:hidden")}`}>
                {group.label}
              </p>
              {/* Collapsed: a hairline stands in for the group label. */}
              <div
                className={`mx-2 my-3 hidden h-px bg-cms-nav-border ${whenCollapsed(
                  "md:block",
                )}`}
                aria-hidden="true"
              />
              <ul
                className="m-0 flex list-none flex-col gap-0.5 p-0"
                aria-label={group.label}
              >
                {group.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={(event) => handleNavClick(event, item.to)}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `cms-nav-link ${isActive ? "cms-nav-link-active" : ""} ${whenCollapsed(
                          "md:justify-center md:px-0",
                        )}`
                      }
                    >
                      <Icon name={item.icon} size={18} className="shrink-0" />
                      <span className={whenCollapsed("md:sr-only")}>
                        {item.label}
                      </span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="hidden shrink-0 border-t border-cms-nav-border p-3 md:block">
          <button
            type="button"
            className={`cms-nav-link w-full ${whenCollapsed("justify-center px-0")}`}
            onClick={toggleCollapsed}
            aria-expanded={!collapsed}
            aria-controls="cms-sidebar"
            title={collapsed ? "Expand menu" : undefined}
          >
            <Icon
              name="chevron-left"
              size={18}
              className={`shrink-0 transition-transform ${whenCollapsed("rotate-180")}`}
            />
            <span className={whenCollapsed("sr-only")}>
              {collapsed ? "Expand menu" : "Collapse menu"}
            </span>
          </button>
        </div>
      </aside>

      <header className="cms-topbar">
        <button
          type="button"
          className="cms-icon-btn h-10 w-10 md:hidden"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
          aria-expanded={drawerOpen}
          aria-controls="cms-sidebar"
        >
          <Icon name="menu" size={20} />
        </button>

        <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
          <ol className="cms-breadcrumb">
            {current && (
              <>
                <li className="hidden shrink-0 sm:block">
                  {current.group.label}
                </li>
                <li className="hidden shrink-0 sm:block" aria-hidden="true">
                  <Icon name="chevron-right" size={14} className="block" />
                </li>
              </>
            )}
            <li className="cms-breadcrumb-current" aria-current="page">
              {pageTitle}
            </li>
          </ol>
        </nav>

        <a
          href={WEBSITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="cms-btn-ghost cms-btn-sm hidden sm:inline-flex"
        >
          View website
          <Icon name="external" size={14} />
        </a>
        <span
          className="hidden h-5 w-px shrink-0 bg-cms-border sm:block"
          aria-hidden="true"
        />
        <UserMenu
          email={user?.email}
          roleLabel={isAdmin ? "Administrator" : "Editor"}
          onSignOut={handleSignOut}
        />
      </header>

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
