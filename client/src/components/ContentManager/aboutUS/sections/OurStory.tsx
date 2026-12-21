import { useFieldArray, useWatch } from "react-hook-form";
import type { AboutUsSectionProps } from "./AboutUsProp";
import { EditorSection } from "../../shared/EditorSection";
import { Repeater, RepeaterItem } from "../../shared/Repeater";
import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";

const OurStory = ({
  register,
  errors,
  control,
  savedImages,
}: AboutUsSectionProps) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "OurStory.missionStatmentCards",
  });

  const cards = useWatch({ control, name: "OurStory.missionStatmentCards" });

  return (
    <EditorSection
      title="Our story"
      description="The story block with its image and text, and the mission cards below it."
    >
      <div className="cms-field-grid">
        <RhfTextInput
          label="Heading"
          path="OurStory.headingOurStory"
          register={register}
          errors={errors}
        />
        <RhfImageUploadField
          id="imgOurStory"
          label="Image"
          hint="Shown beside the story text."
          path="OurStory.imgOurStory"
          register={register}
          errors={errors}
          previewValue={savedImages?.imgOurStory}
          previewAlt="Our story"
        />
        <RhfTextarea
          label="First paragraph"
          path="OurStory.descriptionOurStory"
          register={register}
          errors={errors}
          rows={4}
        />
        <RhfTextarea
          label="Second paragraph"
          path="OurStory.descriptiontwoOurStory"
          register={register}
          errors={errors}
          rows={4}
        />
      </div>

      <Repeater
        title="Mission cards"
        description="The cards in the blue mission and vision band."
        count={fields.length}
        addLabel="Add card"
        onAdd={() =>
          append({
            imgStatment: undefined,
            savedImg: "",
            headingStatment: "",
            descriptionStatement: "",
          })
        }
        emptyText="No mission cards yet."
      >
        {fields.map((field, index) => (
          <RepeaterItem
            key={field.id}
            index={index}
            title={cards?.[index]?.headingStatment}
            fallbackTitle={`Card ${index + 1}`}
            itemName="card"
            onRemove={() => remove(index)}
          >
            {/* Keeps the saved image URL with its card when cards are removed. */}
            <input
              type="hidden"
              {...register(`OurStory.missionStatmentCards.${index}.savedImg`)}
            />
            <div className="cms-field-grid">
              <RhfTextInput
                label="Heading"
                path={`OurStory.missionStatmentCards.${index}.headingStatment`}
                register={register}
                errors={errors}
              />
              <RhfImageUploadField
                id={`imgStatment-${index}`}
                label="Icon or image"
                path={`OurStory.missionStatmentCards.${index}.imgStatment`}
                register={register}
                errors={errors}
                previewValue={cards?.[index]?.savedImg}
                previewAlt="Mission card image"
              />
              <RhfTextarea
                label="Description"
                path={`OurStory.missionStatmentCards.${index}.descriptionStatement`}
                register={register}
                errors={errors}
                rows={4}
                containerClassName="md:col-span-2"
              />
            </div>
          </RepeaterItem>
        ))}
      </Repeater>
    </EditorSection>
  );
};

export default OurStory;
