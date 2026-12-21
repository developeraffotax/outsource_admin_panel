import { useId } from "react";
import type { Control } from "react-hook-form";
import { Icon } from "../../ui/Icon";
import type { ServicesForm } from "./sections/ServicesProps";
import { useServiceName } from "./useServiceName";

type ServiceButtonProps = {
  control: Control<ServicesForm>;
  index: number;
  selected: boolean;
  onSelect: (index: number) => void;
};

const ServiceButton = ({
  control,
  index,
  selected,
  onSelect,
}: ServiceButtonProps) => {
  const { name, slug } = useServiceName(control, index);

  return (
    <button
      type="button"
      className={`cms-btn-secondary max-w-full ${
        selected ? "border-cms-primary bg-cms-primary-soft text-cms-primary" : ""
      }`}
      aria-pressed={selected}
      onClick={() => onSelect(index)}
    >
      <span className="flex min-w-0 flex-col items-start text-left">
        <span className="max-w-full truncate">{name}</span>
        {/* The address tells apart services whose headings read alike. */}
        <span
          className={`max-w-full truncate text-xs font-normal ${
            selected ? "text-cms-primary/80" : "text-cms-text-subtle"
          }`}
        >
          {slug ? `/service/${slug}` : "No page address yet"}
        </span>
      </span>
    </button>
  );
};

/** One entry of the drop-down used on small screens. */
const ServiceOption = ({
  control,
  index,
}: Pick<ServiceButtonProps, "control" | "index">) => {
  const { name, slug } = useServiceName(control, index);

  return <option value={index}>{slug ? `${name} (/${slug})` : name}</option>;
};

type ServicePickerProps = {
  control: Control<ServicesForm>;
  /** One stable key per service, in order. */
  serviceKeys: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onAdd: () => void;
};

/**
 * Chooses which service's page is being edited: a row of buttons, or a
 * drop-down on phones, where the buttons would fill the screen.
 */
const ServicePicker = ({
  control,
  serviceKeys,
  selectedIndex,
  onSelect,
  onAdd,
}: ServicePickerProps) => {
  const labelId = useId();

  return (
    <div className="cms-card p-4">
      <p id={labelId} className="cms-label">
        Service to edit
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {serviceKeys.length > 0 && (
          <select
            className="cms-input sm:hidden"
            aria-labelledby={labelId}
            value={selectedIndex}
            onChange={(event) => onSelect(Number(event.target.value))}
          >
            {serviceKeys.map((key, index) => (
              <ServiceOption key={key} control={control} index={index} />
            ))}
          </select>
        )}

        <div
          role="group"
          aria-labelledby={labelId}
          className="contents max-sm:hidden"
        >
          {serviceKeys.map((key, index) => (
            <ServiceButton
              key={key}
              control={control}
              index={index}
              selected={index === selectedIndex}
              onSelect={onSelect}
            />
          ))}
        </div>

        <button
          type="button"
          className="cms-btn-secondary cms-btn-sm"
          onClick={onAdd}
        >
          <Icon name="plus" size={14} />
          Add service
        </button>
      </div>
    </div>
  );
};

export default ServicePicker;
