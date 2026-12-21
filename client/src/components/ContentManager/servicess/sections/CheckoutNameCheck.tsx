import { useWatch, type Control } from "react-hook-form";
import { Icon } from "../../../ui/Icon";
import { serviceName } from "../useServiceName";
import type { ServicesForm } from "./ServicesProps";

type Clash = {
  /** Name of the plan on this service. */
  plan: string;
  checkoutName: string;
  /** Where else the checkout name is used, e.g. "Bookkeeping › Starter". */
  usedBy: string;
};

const clean = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

/**
 * Plans of one service whose checkout name is also used by another plan.
 *
 * The website's checkout is given only a checkout name, and takes the first
 * plan on the whole site whose name or checkout name matches it. A plan with
 * no checkout name is sold under its plan name, and a plan with no name is not
 * shown at all.
 */
function findClashes(
  services: ServicesForm["services"] | undefined,
  serviceIndex: number,
): Clash[] {
  if (!Array.isArray(services)) return [];

  const plans = services.flatMap((service, index) =>
    (Array.isArray(service?.Pricing?.plans) ? service.Pricing.plans : [])
      .map((plan) => {
        const name = clean(plan?.name);
        return {
          serviceIndex: index,
          label: `${serviceName(service)} › ${name}`,
          name,
          checkoutName: clean(plan?.checkoutName) || name,
        };
      })
      .filter((plan) => plan.name !== ""),
  );

  const clashes: Clash[] = [];
  for (const plan of plans) {
    if (plan.serviceIndex !== serviceIndex) continue;

    const wanted = plan.checkoutName.toLowerCase();
    const other = plans.find(
      (candidate) =>
        candidate !== plan &&
        (candidate.checkoutName.toLowerCase() === wanted ||
          candidate.name.toLowerCase() === wanted),
    );
    if (other) {
      clashes.push({
        plan: plan.name,
        checkoutName: plan.checkoutName,
        usedBy: other.label,
      });
    }
  }
  return clashes;
}

type CheckoutNameCheckProps = {
  control: Control<ServicesForm>;
  /** The service being edited. */
  index: number;
};

/**
 * Warns when a plan on this service shares its checkout name with another
 * plan. It does not stop a save: it is there so the clash gets noticed.
 * Render it for the visible service only, since it watches the whole form.
 */
const CheckoutNameCheck = ({ control, index }: CheckoutNameCheckProps) => {
  const services = useWatch({ control, name: "services" });
  const clashes = findClashes(services, index);

  if (clashes.length === 0) return null;

  return (
    <div className="cms-alert cms-alert-warning mb-3" role="status">
      <Icon name="alert" size={18} className="mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="m-0 font-semibold">
          {clashes.length === 1
            ? "A plan here shares its checkout name with another plan"
            : `${clashes.length} plans here share their checkout name with another plan`}
        </p>
        <p className="m-0 mt-1 text-cms-text-muted">
          When someone presses Buy Now, the website finds the plan by its
          checkout name and takes the first match on the whole site. With a
          shared name, a customer can be charged for, and get a receipt for,
          the other plan. Give each plan its own checkout name under Pricing.
        </p>
        <ul className="m-0 mt-2 list-disc space-y-0.5 pl-5 text-cms-text-muted">
          {clashes.map((clash, position) => (
            <li key={position}>
              <span className="font-medium text-cms-text">{clash.plan}</span>
              : “{clash.checkoutName}” is also used by {clash.usedBy}.
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default CheckoutNameCheck;
