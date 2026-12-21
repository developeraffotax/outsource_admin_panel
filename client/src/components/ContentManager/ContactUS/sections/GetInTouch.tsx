import { useFieldArray, useWatch } from "react-hook-form";
import type { AboutUsSectionProps } from "./ConatctUsProps";
import { EditorSection } from "../../shared/EditorSection";
import { Repeater, RepeaterItem } from "../../shared/Repeater";
import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";

const GetInTouch = ({
  register,
  errors,
  control,
}: AboutUsSectionProps) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "getInTouch",
  });

  const cards = useWatch({ control, name: "getInTouch" });

  return (
    <EditorSection
      title="Contact methods"
      description="The cards listing the ways to get in touch, such as phone, email and WhatsApp."
    >
      <Repeater
        title="Contact methods"
        description="Each card shows an icon, a title, a short description and a contact detail people can click."
        count={fields.length}
        addLabel="Add contact method"
        onAdd={() =>
          append({
            img: undefined,
            savedImg: "",
            title: "",
            description: "",
            detail: "",
            href: "",
          })
        }
        emptyText="No contact methods yet."
      >
        {fields.map((field, index) => (
          <RepeaterItem
            key={field.id}
            index={index}
            title={cards?.[index]?.title}
            fallbackTitle={`Contact method ${index + 1}`}
            itemName="contact method"
            onRemove={() => remove(index)}
          >
            {/* Keeps the saved icon URL with its card when cards are removed. */}
            <input
              type="hidden"
              {...register(`getInTouch.${index}.savedImg`)}
            />
            <div className="cms-field-grid">
              <RhfTextInput
                label="Title"
                path={`getInTouch.${index}.title`}
                register={register}
                errors={errors}
              />
              <RhfImageUploadField
                id={`getInTouch-img-${index}`}
                label="Icon"
                path={`getInTouch.${index}.img`}
                register={register}
                errors={errors}
                previewValue={cards?.[index]?.savedImg}
                previewAlt="Contact method icon"
              />
              <RhfTextarea
                label="Description"
                path={`getInTouch.${index}.description`}
                register={register}
                errors={errors}
                rows={2}
                containerClassName="md:col-span-2"
              />
              <RhfTextInput
                label="Contact detail"
                hint="The phone number, email address or other detail shown on the card."
                path={`getInTouch.${index}.detail`}
                register={register}
                errors={errors}
              />
              <RhfTextInput
                label="Link"
                hint="Where the contact detail goes when clicked, e.g. https://wa.me/447700900123, tel:+447700900123 or mailto:hello@example.com"
                path={`getInTouch.${index}.href`}
                register={register}
                errors={errors}
                inputMode="url"
              />
            </div>
          </RepeaterItem>
        ))}
      </Repeater>
    </EditorSection>
  );
};

export default GetInTouch;
