import type { AboutUsSectionProps } from "./ConatctUsProps";
import { EditorSection } from "../../shared/EditorSection";
import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";

const Hero = ({ register, errors, savedImages }: AboutUsSectionProps) => {
  return (
    <EditorSection
      title="Hero"
      description="The introduction at the top of the Contact us page."
      defaultOpen
    >
      <div className="cms-field-grid">
        <RhfTextInput
          label="Heading"
          hint="Not used at the moment: the Contact us page does not show a heading."
          path="heading"
          register={register}
          errors={errors}
        />
        <RhfImageUploadField
          id="contact-hero-img"
          label="Image"
          hint="Not used at the moment: the Contact us page does not show this image."
          path="img"
          register={register}
          errors={errors}
          previewValue={savedImages?.img}
          previewAlt="Contact us hero"
        />
        <RhfTextarea
          label="Description"
          hint="The line above the contact details and form. Shown on larger screens only."
          path="description"
          register={register}
          errors={errors}
          containerClassName="md:col-span-2"
        />
      </div>
    </EditorSection>
  );
};

export default Hero;
