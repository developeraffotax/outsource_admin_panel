import { useFieldArray, useWatch } from "react-hook-form";
import { createEmptyWhyOutsourceCard } from "../home-form.types";
import type { HomeSectionProps } from "./section-props.types";
import { EditorSection } from "../../shared/EditorSection";
import { Repeater, RepeaterItem } from "../../shared/Repeater";
import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";

const WhyOutsourceSection = ({
  register,
  errors,
  control,
  savedImages,
}: HomeSectionProps) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "whyOutsourceCardSections",
  });

  const points = useWatch({ control, name: "whyOutsourceCardSections" });

  return (
    <EditorSection
      title="Why outsource"
      description="The block explaining the benefits, with its images and bullet points."
    >
      <div className="cms-field-grid">
        <RhfTextInput
          label="Small label"
          hint="Shown above the heading."
          path="whyOutsourcing"
          register={register}
          errors={errors}
        />
        <RhfTextInput
          label="Heading"
          path="headingWhyOutsourcing"
          register={register}
          errors={errors}
        />
        <RhfTextarea
          label="Description"
          path="descriptionWhyOutsourcing"
          register={register}
          errors={errors}
          containerClassName="md:col-span-2"
        />
      </div>

      <div className="cms-field-grid">
        <RhfImageUploadField
          id="imgWhyOutsourcing"
          label="Main image"
          path="imgWhyOutsourcing"
          register={register}
          errors={errors}
          previewValue={savedImages?.imgWhyOutsoutcing}
          previewAlt="Main image"
        />
        <RhfImageUploadField
          id="imgTwoWhyOutsourcing"
          label="Second image"
          path="imgTwoWhyOutsourcing"
          register={register}
          errors={errors}
          previewValue={savedImages?.imgtwoWhyOutsoutcing}
          previewAlt="Second image"
        />
        <RhfImageUploadField
          id="whyOutSourceAccounting"
          label="Accounting image"
          path="whyOutSourceAccounting"
          register={register}
          errors={errors}
          previewValue={savedImages?.whyOutSourceAccounting}
          previewAlt="Accounting image"
        />
      </div>

      <Repeater
        title="Bullet points"
        description="Each point has a short line of text and a small icon."
        count={fields.length}
        addLabel="Add point"
        onAdd={() => append(createEmptyWhyOutsourceCard())}
        emptyText="No bullet points yet."
      >
        {fields.map((field, index) => (
          <RepeaterItem
            key={field.id}
            index={index}
            title={points?.[index]?.pointerTextWhyOutsourcing}
            fallbackTitle={`Point ${index + 1}`}
            itemName="point"
            onRemove={() => remove(index)}
          >
            <input
              type="hidden"
              {...register(
                `whyOutsourceCardSections.${index}.existingWhyCardImage`,
              )}
            />
            <div className="cms-field-grid">
              <RhfTextInput
                label="Text"
                path={`whyOutsourceCardSections.${index}.pointerTextWhyOutsourcing`}
                register={register}
                errors={errors}
              />
              <RhfImageUploadField
                id={`why-card-${index}-image`}
                label="Icon"
                path={`whyOutsourceCardSections.${index}.imgPointerWhyOutsourcing`}
                register={register}
                errors={errors}
                previewValue={points?.[index]?.existingWhyCardImage}
                previewAlt="Point icon"
              />
            </div>
          </RepeaterItem>
        ))}
      </Repeater>
    </EditorSection>
  );
};

export default WhyOutsourceSection;
