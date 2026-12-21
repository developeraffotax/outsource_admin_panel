import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";
import type { ServiceSectionProps } from "./ServicesProps";

type CardFieldsProps = Pick<ServiceSectionProps, "register" | "errors"> & {
  /** Path of one card, e.g. `services.0.WhatYouGet.card.2`. */
  path: string;
  /** Name of the card's image field. Process steps call it "imgSrc". */
  imageField?: "img" | "imgSrc";
  imageAlt?: string;
};

/** The fields every card and step on a service page shares. */
const CardFields = ({
  path,
  register,
  errors,
  imageField = "img",
  imageAlt = "Card image",
}: CardFieldsProps) => {
  return (
    <div className="cms-field-grid">
      <RhfTextInput
        label="Title"
        path={`${path}.title`}
        register={register}
        errors={errors}
      />
      <RhfImageUploadField
        label="Icon or image"
        path={`${path}.${imageField}`}
        register={register}
        errors={errors}
        previewAlt={imageAlt}
      />
      <RhfTextarea
        label="Description"
        path={`${path}.description`}
        register={register}
        errors={errors}
        containerClassName="md:col-span-2"
      />
    </div>
  );
};

export default CardFields;
