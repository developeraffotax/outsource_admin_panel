import { useId } from "react";
import { useFieldArray, useWatch } from "react-hook-form";
import { Icon } from "../../../ui/Icon";
import { EditorSection } from "../../shared/EditorSection";
import { Repeater, RepeaterItem } from "../../shared/Repeater";
import RhfFieldError from "../../shared/RhfFieldError";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";
import type { PricingPlan } from "../Services.type";
import {
  createEmptyPricingFeature,
  createEmptyPricingPlan,
  parseOptionalNumber,
} from "../services-form.helpers";
import { liveRows } from "./liveRows";
import type { ServiceSectionProps } from "./ServicesProps";

/** "Starter · £49": enough to tell the plans apart while they are collapsed. */
const planTitle = (plan: Partial<PricingPlan> | undefined) => {
  const name = plan?.name?.trim();
  if (!name) return undefined;

  const price = parseOptionalNumber(plan?.price);
  if (price === undefined) return name;

  return `${name} · ${plan?.currency?.trim() ?? ""}${price.toLocaleString("en-GB")}`;
};

type PlanFieldsProps = Pick<
  ServiceSectionProps,
  "register" | "control" | "errors"
> & {
  path: `services.${number}.Pricing.plans.${number}`;
  /** The plan's live values, used to show which features are crossed out. */
  plan: Partial<PricingPlan> | undefined;
};

const PlanFields = ({
  path,
  plan,
  register,
  control,
  errors,
}: PlanFieldsProps) => {
  const id = useId();

  const { fields, append, remove } = useFieldArray({
    control,
    name: `${path}.features`,
  });

  return (
    <>
      <div className="cms-field-grid">
        <RhfTextInput
          label="Plan name"
          hint="A plan without a name is not shown on the website."
          path={`${path}.name`}
          register={register}
          errors={errors}
        />

        {/* Built by hand because RhfTextInput has no `step`. */}
        <div>
          <label htmlFor={`${id}-price`} className="cms-label">
            Price
          </label>
          <input
            id={`${id}-price`}
            type="number"
            step="0.01"
            inputMode="decimal"
            className="cms-input"
            aria-describedby={`${id}-price-hint`}
            {...register(`${path}.price` as const, {
              setValueAs: parseOptionalNumber,
            })}
          />
          <p id={`${id}-price-hint`} className="cms-hint">
            Numbers only, for example 49 or 49.99.
          </p>
          <RhfFieldError errors={errors} path={`${path}.price`} />
        </div>

        <RhfTextInput
          label="Currency symbol"
          hint="Shown in front of the price, for example £."
          path={`${path}.currency`}
          register={register}
          errors={errors}
        />
        <RhfTextInput
          label="Billing cycle"
          hint='How often it is charged, for example "One-Off Yearly Fee".'
          path={`${path}.billingCycle`}
          register={register}
          errors={errors}
        />
        <RhfTextarea
          label="Description"
          path={`${path}.description`}
          register={register}
          errors={errors}
          rows={2}
          containerClassName="md:col-span-2"
        />
        <RhfTextInput
          label="Checkout name"
          hint="The name shown on the payment page and receipt. Checkout uses it to find the price, so give every plan on the site a different one."
          path={`${path}.checkoutName`}
          register={register}
          errors={errors}
        />
        <RhfTextInput
          label="Plan ID"
          hint="A short unique ID for this plan, for example aa-starter. Avoid changing it once the plan is live."
          path={`${path}.id`}
          register={register}
          errors={errors}
        />
      </div>

      <div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-cms-text">
          <input
            type="checkbox"
            className="cms-checkbox"
            aria-describedby={`${id}-popular-hint`}
            {...register(`${path}.isPopular` as const)}
          />
          Mark as most popular
        </label>
        <p id={`${id}-popular-hint`} className="cms-hint">
          Adds a "Most Popular" badge to this plan on the website.
        </p>
      </div>

      <div className="space-y-3 border-t border-cms-border pt-4">
        <div>
          <h4 className="cms-subsection-title">
            Features
            <span className="cms-count">{fields.length}</span>
          </h4>
          <p className="m-0 mt-0.5 text-xs text-cms-text-subtle">
            Tick the features this plan includes. Unticked features are shown
            crossed out on the website.
          </p>
        </div>

        {fields.length === 0 ? (
          <p className="m-0 rounded-md border border-dashed border-cms-border-strong bg-cms-surface-soft px-4 py-4 text-center text-sm text-cms-text-subtle">
            No features yet.
          </p>
        ) : (
          <ul className="m-0 list-none space-y-2 p-0">
            {fields.map((field, featureIndex) => {
              const position = featureIndex + 1;
              const included = Boolean(plan?.features?.[featureIndex]?.included);

              return (
                <li key={field.id} className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    className="cms-checkbox"
                    aria-label={`Feature ${position} is included in this plan`}
                    title="Included in this plan"
                    {...register(
                      `${path}.features.${featureIndex}.included` as const,
                    )}
                  />
                  <input
                    type="text"
                    className={`cms-input min-w-0 flex-1 ${
                      included ? "" : "text-cms-text-subtle line-through"
                    }`}
                    aria-label={`Feature ${position}`}
                    {...register(
                      `${path}.features.${featureIndex}.text` as const,
                    )}
                  />
                  <button
                    type="button"
                    className="cms-icon-btn cms-icon-btn-danger"
                    onClick={() => remove(featureIndex)}
                    aria-label={`Remove feature ${position}`}
                    title="Remove feature"
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <button
          type="button"
          className="cms-btn-secondary cms-btn-sm"
          onClick={() =>
            append(createEmptyPricingFeature(), {
              // Put the cursor in the new feature's text, not on its checkbox.
              focusName: `${path}.features.${fields.length}.text`,
            })
          }
        >
          <Icon name="plus" size={14} />
          Add feature
        </button>
      </div>
    </>
  );
};

const Pricing = ({ index, register, control, errors }: ServiceSectionProps) => {
  const path = `services.${index}.Pricing` as const;

  const { fields, append, remove } = useFieldArray({
    control,
    name: `${path}.plans`,
  });
  const plans = useWatch({ control, name: `${path}.plans` });
  const rows = liveRows(fields, plans);

  return (
    <EditorSection
      title="Pricing"
      description="The plans people can buy on this page. Pricing only shows on the website once there is at least one plan."
    >
      <div className="cms-field-grid">
        <RhfTextInput
          label="Small label"
          hint="Shown above the heading."
          path={`${path}.config.eyebrow`}
          register={register}
          errors={errors}
        />
        <RhfTextInput
          label="Heading"
          path={`${path}.config.title`}
          register={register}
          errors={errors}
        />
        <RhfTextarea
          label="Description"
          path={`${path}.config.description`}
          register={register}
          errors={errors}
          rows={2}
          containerClassName="md:col-span-2"
        />
      </div>

      <Repeater
        title="Plans"
        description="Each plan is one pricing card with its own Buy Now button."
        count={rows.length}
        addLabel="Add plan"
        onAdd={() => append(createEmptyPricingPlan())}
        emptyText="No plans yet."
      >
        {rows.map((field, planIndex) => (
          <RepeaterItem
            key={field.id}
            index={planIndex}
            title={planTitle(plans?.[planIndex])}
            fallbackTitle={`Plan ${planIndex + 1}`}
            itemName="plan"
            onRemove={() => remove(planIndex)}
          >
            <PlanFields
              path={`${path}.plans.${planIndex}`}
              plan={plans?.[planIndex]}
              register={register}
              control={control}
              errors={errors}
            />
          </RepeaterItem>
        ))}
      </Repeater>
    </EditorSection>
  );
};

export default Pricing;
