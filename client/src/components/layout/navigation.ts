import type { IconName } from "../ui/Icon";

export type NavItem = {
  to: string;
  label: string;
  icon: IconName;
};

export type NavGroup = {
  label: string;
  /** Hidden from non-admins (the routes are guarded in App.tsx as well). */
  adminOnly?: boolean;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    adminOnly: true,
    items: [
      { to: "/dashboard", label: "Dashboard", icon: "dashboard" },
      { to: "/analytics", label: "Analytics", icon: "analytics" },
      { to: "/orders", label: "Orders", icon: "orders" },
    ],
  },
  {
    label: "Website content",
    items: [
      { to: "/home", label: "Homepage", icon: "home" },
      { to: "/services", label: "Services", icon: "services" },
      { to: "/about-us", label: "About us", icon: "info" },
      { to: "/faq", label: "FAQs", icon: "help" },
      { to: "/contact-us", label: "Contact us", icon: "mail" },
      { to: "/buy-service", label: "Prices", icon: "tag" },
    ],
  },
  {
    label: "Settings",
    adminOnly: true,
    items: [{ to: "/users", label: "Users", icon: "users" }],
  },
];

/** The sidebar entry for a URL, with the group it sits in (for the breadcrumb). */
export const findNavEntry = (
  pathname: string,
): { group: NavGroup; item: NavItem } | undefined => {
  for (const group of NAV_GROUPS) {
    const item = group.items.find(
      (entry) => pathname === entry.to || pathname.startsWith(`${entry.to}/`),
    );
    if (item) return { group, item };
  }
  return undefined;
};
