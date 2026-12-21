import { useFieldArray, useWatch } from "react-hook-form";
import { EditorSection } from "../../shared/EditorSection";
import { Repeater, RepeaterItem } from "../../shared/Repeater";
import RhfTextInput from "../../shared/RhfTextInput";
import CardFields from "./CardFields";
import { liveRows } from "./liveRows";
import type { ServiceSectionProps } from "./ServicesProps";

const ServiceProcess = ({
  index,
  register,
  control,
  errors,
}: ServiceSectionProps) => {
  const path = `services.${index}.ServiceProcess` as const;

  const { fields, append, remove } = useFieldArray({
    control,
    name: `${path}.stepCard`,
  });
  const steps = useWatch({ control, name: `${path}.stepCard` });
  const rows = liveRows(fields, steps);

  return (
    <EditorSection
      title="Service process"
      description="The step-by-step cards that explain how the service is carried out."
    >
      <fieldset className="min-w-0">
        <legend className="cms-label">Heading</legend>
        <p className="cms-hint mt-0 mb-3">
          Written in two parts so the second part can be shown in the highlight
          colour.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <RhfTextInput
            label="First part"
            path={`${path}.heading`}
            register={register}
            errors={errors}
          />
          <RhfTextInput
            label="Highlighted part"
            path={`${path}.highlightheading`}
            register={register}
            errors={errors}
          />
        </div>
      </fieldset>

      <Repeater
        title="Steps"
        count={rows.length}
        addLabel="Add step"
        onAdd={() => append({ imgSrc: undefined, title: "", description: "" })}
        emptyText="No steps yet."
      >
        {rows.map((field, stepIndex) => (
          <RepeaterItem
            key={field.id}
            index={stepIndex}
            title={steps?.[stepIndex]?.title}
            fallbackTitle={`Step ${stepIndex + 1}`}
            itemName="step"
            onRemove={() => remove(stepIndex)}
          >
            <CardFields
              path={`${path}.stepCard.${stepIndex}`}
              imageField="imgSrc"
              imageAlt="Step image"
              register={register}
              errors={errors}
            />
          </RepeaterItem>
        ))}
      </Repeater>
    </EditorSection>
  );
};

export default ServiceProcess;
