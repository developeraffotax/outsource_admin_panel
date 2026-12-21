import { useFieldArray, useWatch } from "react-hook-form";
import type { AboutUsSectionProps } from "./AboutUsProp";
import { EditorSection } from "../../shared/EditorSection";
import { Repeater, RepeaterItem } from "../../shared/Repeater";
import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";

const OurValue = ({
  register,
  errors,
  control,
}: AboutUsSectionProps) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "OurValue",
  });

  const values = useWatch({ control, name: "OurValue" });

  return (
    <EditorSection
      title="Our values"
      description="The row of picture cards near the bottom of the About us page."
    >
      <Repeater
        title="Value cards"
        description="Each card is a picture with a line of text under it."
        count={fields.length}
        addLabel="Add card"
        onAdd={() =>
          append({
            imgValue: undefined,
            savedImg: "",
            headingValue: "",
            descriptionValue: "",
          })
        }
        emptyText="No value cards yet."
      >
        {fields.map((field, index) => {
          const card = values?.[index];

          return (
            <RepeaterItem
              key={field.id}
              index={index}
              title={card?.headingValue || card?.descriptionValue}
              fallbackTitle={`Card ${index + 1}`}
              itemName="card"
              onRemove={() => remove(index)}
            >
              {/* Keeps the saved image URL with its card when cards are removed. */}
              <input
                type="hidden"
                {...register(`OurValue.${index}.savedImg`)}
              />
              <div className="cms-field-grid">
                <RhfTextInput
                  label="Heading"
                  path={`OurValue.${index}.headingValue`}
                  register={register}
                  errors={errors}
                />
                <RhfImageUploadField
                  id={`imgValue-${index}`}
                  label="Picture"
                  hint="A portrait picture works best."
                  path={`OurValue.${index}.imgValue`}
                  register={register}
                  errors={errors}
                  previewValue={card?.savedImg}
                  previewAlt="Value card picture"
                />
                <RhfTextarea
                  label="Description"
                  hint="The text under the picture. Leave it empty to show the heading there instead."
                  path={`OurValue.${index}.descriptionValue`}
                  register={register}
                  errors={errors}
                  containerClassName="md:col-span-2"
                />
              </div>
            </RepeaterItem>
          );
        })}
      </Repeater>
    </EditorSection>
  );
};

export default OurValue;
