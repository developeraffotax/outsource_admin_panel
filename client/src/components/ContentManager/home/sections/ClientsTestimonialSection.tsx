import { useFieldArray, useWatch } from "react-hook-form";
import { createEmptyTestimonialCard } from "../home-form.types";
import type { HomeSectionProps } from "./section-props.types";
import { EditorSection } from "../../shared/EditorSection";
import { Repeater, RepeaterItem } from "../../shared/Repeater";
import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";

const ClientsTestimonialSection = ({
  register,
  errors,
  control,
}: HomeSectionProps) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "clientsTestimonial.testimonialCards",
  });

  const testimonials = useWatch({
    control,
    name: "clientsTestimonial.testimonialCards",
  });

  return (
    <EditorSection
      title="Testimonials"
      description="What clients say about you."
    >
      <RhfTextInput
        label="Heading"
        path="clientsTestimonial.heading"
        register={register}
        errors={errors}
      />

      <Repeater
        title="Testimonials"
        count={fields.length}
        addLabel="Add testimonial"
        onAdd={() => append(createEmptyTestimonialCard())}
        emptyText="No testimonials yet."
      >
        {fields.map((field, index) => {
          const base = `clientsTestimonial.testimonialCards.${index}` as const;
          const card = testimonials?.[index];

          return (
            <RepeaterItem
              key={field.id}
              index={index}
              title={card?.testimonialPersonName || card?.testimonialTitle}
              fallbackTitle={`Testimonial ${index + 1}`}
              itemName="testimonial"
              onRemove={() => remove(index)}
            >
              <input
                type="hidden"
                {...register(`${base}.existingTestimonialBgImg`)}
              />
              <input
                type="hidden"
                {...register(`${base}.existingTestimonialPersonImg`)}
              />
              <div className="cms-field-grid">
                <RhfTextInput
                  label="Person's name"
                  path={`${base}.testimonialPersonName`}
                  register={register}
                  errors={errors}
                />
                <RhfTextInput
                  label="Title"
                  hint="A short headline for the quote."
                  path={`${base}.testimonialTitle`}
                  register={register}
                  errors={errors}
                />
                <RhfTextarea
                  label="Quote"
                  path={`${base}.testimonialDescription`}
                  register={register}
                  errors={errors}
                  rows={4}
                  containerClassName="md:col-span-2"
                />
                <RhfImageUploadField
                  id={`testimonial-card-${index}-testimonialPersonImg`}
                  label="Person's photo"
                  path={`${base}.testimonialPersonImg`}
                  register={register}
                  errors={errors}
                  previewValue={card?.existingTestimonialPersonImg}
                  previewAlt="Person"
                />
                <RhfImageUploadField
                  id={`testimonial-card-${index}-testimonialBgImg`}
                  label="Background image"
                  path={`${base}.testimonialBgImg`}
                  register={register}
                  errors={errors}
                  previewValue={card?.existingTestimonialBgImg}
                  previewAlt="Testimonial background"
                />
              </div>
            </RepeaterItem>
          );
        })}
      </Repeater>
    </EditorSection>
  );
};

export default ClientsTestimonialSection;
