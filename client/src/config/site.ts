// Public website the CMS feeds. Used only for "View live page" links.
const websiteFromEnv =
  (import.meta.env.VITE_WEBSITE_URL as string | undefined) ??
  "https://outsourceaccountings.co.uk";

export const WEBSITE_URL = websiteFromEnv.trim().replace(/\/+$/, "");

/** Absolute URL of a page on the public website, e.g. `liveUrl("/faqs")`. */
export const liveUrl = (path = "/") =>
  `${WEBSITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
