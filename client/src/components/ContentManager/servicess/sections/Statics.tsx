import { useFieldArray, useWatch } from "react-hook-form";
import { EditorSection } from "../../shared/EditorSection";
import { Repeater, RepeaterItem } from "../../shared/Repeater";
import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";
import CardFields from "./CardFields";
import { liveRows } from "./liveRows";
import type { ServiceSectionProps } from "./ServicesProps";

// The saved data calls this block "statics"; on the page it is the
// "How our … service works" block.
const Statics = ({ index, register, control, errors }: ServiceSectionProps) => {
  const path = `services.${index}.statics` as const;

  const { fields, append, remove } = useFieldArray({
    control,
    name: `${path}.card`,
  });
  const points = useWatch({ control, name: `${path}.card` });
  const rows = liveRows(fields, points);

  return (
    <EditorSection
      title="How it works"
      description="A heading and short description with a list of points, shown next to an image."
    >
      <div className="cms-field-grid">
        <RhfTextInput
          label="Heading"
          path={`${path}.heading`}
          register={register}
          errors={errors}
        />
        <RhfImageUploadField
          label="Image"
          path={`${path}.img`}
          register={register}
          errors={errors}
          previewAlt="How it works"
        />
        <RhfTextarea
          label="Description"
          path={`${path}.description`}
          register={register}
          errors={errors}
          containerClassName="md:col-span-2"
        />
      </div>

      <Repeater
        title="Points"
        description="Each point has a small icon, a title and a short description."
        count={rows.length}
        addLabel="Add point"
        onAdd={() => append({ img: undefined, title: "", description: "" })}
        emptyText="No points yet."
      >
        {rows.map((field, pointIndex) => (
          <RepeaterItem
            key={field.id}
            index={pointIndex}
            title={points?.[pointIndex]?.title}
            fallbackTitle={`Point ${pointIndex + 1}`}
            itemName="point"
            onRemove={() => remove(pointIndex)}
          >
            <CardFields
              path={`${path}.card.${pointIndex}`}
              imageAlt="Point icon"
              register={register}
              errors={errors}
            />
          </RepeaterItem>
        ))}
      </Repeater>
    </EditorSection>
  );
};

export default Statics;
