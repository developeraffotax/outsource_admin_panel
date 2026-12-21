import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { confirm } from "../../../utils/confirm";
import { Icon } from "../../ui/Icon";
import { EditorForm } from "../shared/EditorForm";
import { EditorPage } from "../shared/EditorPage";
import { EditorSection } from "../shared/EditorSection";
import RhfTextInput from "../shared/RhfTextInput";
import { useContentLoader } from "../shared/useContentLoader";
import { useSaveContent } from "../shared/useSaveContent";

type BuyServiceEntry = {
  name: string;
  price: string;
};

type BuyServiceFormValues = {
  nameAndPrice: BuyServiceEntry[];
};

// Shape of the saved content: the backend calls the list "entries".
type BuyServiceContent = {
  entries?: Partial<BuyServiceEntry>[];
};

// Shown when nothing has been saved yet.
const defaultEntries: BuyServiceEntry[] = [
  { name: "Company Accounts & Tax Return!", price: "299" },
  { name: "Bookkeeping", price: "" },
  { name: "Company Formation", price: "" },
];

const BuyService = () => {
  const methods = useForm<BuyServiceFormValues>({
    defaultValues: {
      nameAndPrice: defaultEntries,
    },
  });
  const {
    control,
    register,
    reset,
    formState: { errors },
  } = methods;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "nameAndPrice",
  });

  const entries = useWatch({ control, name: "nameAndPrice" });

  // Fills the form from saved content: on first load and again after a save,
  // so the form always mirrors what is live (and counts as "no changes").
  const applyContent = (
    content: BuyServiceContent | null | undefined,
    { afterSave = false } = {},
  ) => {
    const saved = content?.entries;
    if (!Array.isArray(saved)) return;
    // An empty list on first load means nothing was saved yet: keep the
    // starter entries. After a save it means every row was removed.
    if (saved.length === 0 && !afterSave) return;
    reset({
      nameAndPrice: saved.map((entry) => ({
        name: entry.name ?? "",
        price: entry.price ?? "",
      })),
    });
  };

  const { status, retry } = useContentLoader<BuyServiceContent | null>(
    "/api/content/buy-service",
    applyContent,
  );
  const { saving, save } = useSaveContent();

  const onSubmit = async (data: BuyServiceFormValues) => {
    // Plain JSON: this form has no files.
    const result = await save<BuyServiceContent>(
      "/api/content/buy-service",
      { entries: data.nameAndPrice },
      "Prices",
    );
    if (result.ok) applyContent(result.content, { afterSave: true });
  };

  const entryName = (index: number) =>
    entries?.[index]?.name?.trim() || `Service ${index + 1}`;

  const handleRemove = async (index: number) => {
    const confirmed = await confirm({
      title: "Remove this service?",
      message: `"${entryName(index)}" will be removed from the price list the next time you save.`,
      confirmLabel: "Remove service",
      tone: "danger",
    });
    if (confirmed) remove(index);
  };

  return (
    <EditorPage
      title="Prices"
      description="The services people can buy online and what each one costs. These prices are used at checkout."
      status={status}
      onRetry={retry}
    >
      <EditorForm
        methods={methods}
        onSubmit={onSubmit}
        saving={saving}
        showSectionTools={false}
      >
        <EditorSection
          title="Services and prices"
          description="One row for each service. Enter prices in pounds, e.g. 299 or 299.99"
          count={fields.length}
          defaultOpen
        >
          {fields.length === 0 ? (
            <p className="rounded-md border border-dashed border-cms-border-strong px-4 py-5 text-center text-sm text-cms-text-subtle">
              No services yet. Add one to start selling online.
            </p>
          ) : (
            // A container query, not a screen breakpoint: name and price sit
            // side by side only when the list itself is wide enough (the
            // sidebar makes the page narrow on mid-size screens).
            <ul className="@container space-y-3">
              {fields.map((field, index) => (
                <li
                  key={field.id}
                  className="flex items-start gap-2 rounded-md border border-cms-border bg-cms-surface-soft p-3 @lg:gap-3 @lg:p-4"
                >
                  <div className="grid min-w-0 flex-1 gap-4 @lg:grid-cols-[minmax(0,1fr)_11rem]">
                    <RhfTextInput
                      label="Service name"
                      path={`nameAndPrice.${index}.name`}
                      register={register}
                      errors={errors}
                      registerOptions={{ required: "Please enter name" }}
                    />
                    <RhfTextInput
                      label="Price"
                      path={`nameAndPrice.${index}.price`}
                      register={register}
                      errors={errors}
                      prefix="£"
                      inputMode="decimal"
                      registerOptions={{
                        required: "Please enter price",
                        pattern: {
                          value: /^\d+(\.\d{1,2})?$/,
                          message:
                            "Please enter a valid number (e.g. 299 or 299.99)",
                        },
                      }}
                    />
                  </div>
                  {/* mt-7 lines the button up with the first input, below its label. */}
                  <button
                    type="button"
                    className="cms-icon-btn cms-icon-btn-danger mt-7"
                    onClick={() => handleRemove(index)}
                    aria-label={`Remove ${entryName(index)}`}
                    title="Remove service"
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            className="cms-btn-secondary cms-btn-sm"
            onClick={() => append({ name: "", price: "" })}
          >
            <Icon name="plus" size={14} />
            Add a service
          </button>
        </EditorSection>
      </EditorForm>
    </EditorPage>
  );
};

export default BuyService;
