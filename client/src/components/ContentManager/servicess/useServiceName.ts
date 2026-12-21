import { useWatch, type Control } from "react-hook-form";
import type { ServicesForm } from "./sections/ServicesProps";

const clean = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

type NamedService = { titleHighlight?: unknown; title?: unknown; slug?: unknown };

/**
 * The name to show for a service. Its heading is saved in parts ("Reliable" +
 * "Bookkeeping" + "Services") and the highlighted part is the one that names it.
 */
export const serviceName = (service: NamedService | undefined): string =>
  clean(service?.titleHighlight) ||
  clean(service?.title) ||
  clean(service?.slug) ||
  "New service";

/** A service's name and page address, kept live while its fields are edited. */
export function useServiceName(control: Control<ServicesForm>, index: number) {
  const base = `services.${index}` as const;
  const [titleHighlight, title, slug] = useWatch({
    control,
    name: [`${base}.titleHighlight`, `${base}.title`, `${base}.slug`],
  });

  return {
    name: serviceName({ titleHighlight, title, slug }),
    slug: clean(slug),
  };
}
