import { useFieldArray, useWatch } from "react-hook-form";
import { createEmptyHeroCard } from "../home-form.types";
import type { HomeSectionProps } from "./section-props.types";
import { EditorSection } from "../../shared/EditorSection";
import { Repeater, RepeaterItem } from "../../shared/Repeater";
import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfSelect from "../../shared/RhfSelect";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";

const HeroSection = ({
  register,
  errors,
  control,
  savedImages,
}: HomeSectionProps) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "heroCardSections",
  });

  const heroCards = useWatch({ control, name: "heroCardSections" });

  return (
    <EditorSection
      title="Hero"
      description="The banner at the top of the homepage: heading, intro text, button and feature cards."
      defaultOpen
    >
      <RhfTextInput
        label="Badge text"
        hint="The small label shown above the main heading."
        path="title"
        register={register}
        errors={errors}
      />

      <fieldset className="min-w-0">
        <legend className="cms-label">Main heading</legend>
        <p className="cms-hint mt-0 mb-3">
          Written in three parts so the middle part can be shown in the
          highlight colour.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <RhfTextInput
            path="headingFirstText"
            register={register}
            errors={errors}
            label="First part"
          />
          <RhfTextInput
            path="headingMiddleText"
            register={register}
            errors={errors}
            label="Highlighted part"
          />
          <RhfTextInput
            path="headingEndText"
            register={register}
            errors={errors}
            label="Last part"
          />
        </div>
      </fieldset>

      <div className="cms-field-grid">
        <RhfTextarea
          label="Intro paragraph 1"
          path="descriptionHeroHomepage"
          register={register}
          errors={errors}
        />
        <RhfTextarea
          label="Intro paragraph 2"
          path="descriptionHeroHomePageTwo"
          register={register}
          errors={errors}
        />
        <RhfTextInput
          label="Button text"
          hint="The call-to-action button under the intro text."
          path="freeConsultation"
          register={register}
          errors={errors}
        />
      </div>

      <div className="cms-field-grid">
        <RhfImageUploadField
          id="bgImage"
          label="Background image"
          hint="A wide image works best, at least 1600px across."
          path="bgImage"
          register={register}
          errors={errors}
          previewValue={savedImages?.bgImage}
          previewAlt="Hero background"
        />
        <RhfImageUploadField
          id="ukFlag"
          label="UK flag image"
          path="ukFlag"
          register={register}
          errors={errors}
          previewValue={savedImages?.ukFlag}
          previewAlt="UK flag"
        />
      </div>

      <RhfSelect
        label="Feature cards title"
        hint="The label shown with the group of cards below."
        path="heroCardName"
        register={register}
        errors={errors}
        placeholder="Choose a title"
        options={[
          { label: "Services", value: "Services" },
          { label: "Features", value: "Features" },
          { label: "Highlights", value: "Highlights" },
        ]}
        containerClassName="max-w-xs"
      />

      <Repeater
        title="Feature cards"
        description="The small cards shown in the hero."
        count={fields.length}
        addLabel="Add card"
        onAdd={() => append(createEmptyHeroCard())}
        emptyText="No feature cards yet."
      >
        {fields.map((field, index) => (
          <RepeaterItem
            key={field.id}
            index={index}
            title={heroCards?.[index]?.title}
            fallbackTitle={`Card ${index + 1}`}
            itemName="card"
            onRemove={() => remove(index)}
          >
            <input
              type="hidden"
              {...register(`heroCardSections.${index}.existingImageUrl`)}
            />
            <div className="cms-field-grid">
              <RhfTextInput
                label="Title"
                path={`heroCardSections.${index}.title`}
                register={register}
                errors={errors}
              />
              <RhfTextInput
                label="Text"
                path={`heroCardSections.${index}.content`}
                register={register}
                errors={errors}
              />
              <RhfImageUploadField
                id={`hero-card-${index}-image`}
                label="Icon or image"
                path={`heroCardSections.${index}.image`}
                register={register}
                errors={errors}
                previewValue={heroCards?.[index]?.existingImageUrl}
                previewAlt="Card image"
              />
            </div>
          </RepeaterItem>
        ))}
      </Repeater>
    </EditorSection>
  );
};

export default HeroSection;
