import { useFieldArray, useWatch } from "react-hook-form";
import { createEmptyServiceCard } from "../home-form.types";
import type { HomeSectionProps } from "./section-props.types";
import { EditorSection } from "../../shared/EditorSection";
import { Repeater, RepeaterItem } from "../../shared/Repeater";
import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";

const ServiceSection = ({ register, errors, control }: HomeSectionProps) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "serviceCards",
  });

  const serviceCards = useWatch({ control, name: "serviceCards" });

  return (
    <EditorSection
      title="Services"
      description="The services heading and one card for each service you offer."
    >
      <RhfTextInput
        label="Heading"
        path="headingService"
        register={register}
        errors={errors}
      />
      <RhfTextarea
        label="Description"
        path="descriptionService"
        register={register}
        errors={errors}
      />

      <Repeater
        title="Service cards"
        count={fields.length}
        addLabel="Add service card"
        onAdd={() => append(createEmptyServiceCard())}
        emptyText="No service cards yet."
      >
        {fields.map((field, index) => (
          <RepeaterItem
            key={field.id}
            index={index}
            title={serviceCards?.[index]?.titleServiceCard}
            fallbackTitle={`Service card ${index + 1}`}
            itemName="service card"
            onRemove={() => remove(index)}
          >
            <input
              type="hidden"
              {...register(`serviceCards.${index}.existingServiceCardImage`)}
            />
            <div className="cms-field-grid">
              <RhfTextInput
                label="Title"
                path={`serviceCards.${index}.titleServiceCard`}
                register={register}
                errors={errors}
              />
              <RhfTextInput
                label="Button text"
                path={`serviceCards.${index}.buttontxtServiceCard`}
                register={register}
                errors={errors}
              />
              <RhfTextarea
                label="Description"
                path={`serviceCards.${index}.descriptionServiceCard`}
                register={register}
                errors={errors}
                containerClassName="md:col-span-2"
              />
              <RhfTextInput
                label="Button link"
                hint="Where the button goes, e.g. /service/bookkeeping"
                placeholder="/service/example"
                path={`serviceCards.${index}.pglink`}
                register={register}
                errors={errors}
              />
              <RhfImageUploadField
                id={`service-card-${index}-imgServiceCard`}
                label="Card image"
                path={`serviceCards.${index}.imgServiceCard`}
                register={register}
                errors={errors}
                previewValue={serviceCards?.[index]?.existingServiceCardImage}
                previewAlt="Service card image"
              />
            </div>
          </RepeaterItem>
        ))}
      </Repeater>
    </EditorSection>
  );
};

export default ServiceSection;
