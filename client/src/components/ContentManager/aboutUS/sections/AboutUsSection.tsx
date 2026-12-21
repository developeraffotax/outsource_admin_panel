import type { AboutUsSectionProps } from "./AboutUsProp";
import { EditorSection } from "../../shared/EditorSection";
import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfTextInput from "../../shared/RhfTextInput";

const AboutUsSection = ({
  register,
  errors,
  savedImages,
}: AboutUsSectionProps) => {
  return (
    <EditorSection
      title="Hero"
      description="The top of the About us page: the heading, the line under it and the main image."
      defaultOpen
    >
      <div className="cms-field-grid">
        <RhfTextInput
          label="Heading"
          path="heading"
          register={register}
          errors={errors}
        />
        <RhfTextInput
          label="Sub-heading"
          hint="The line shown under the heading."
          path="subHeading"
          register={register}
          errors={errors}
        />
        <RhfImageUploadField
          id="imgHero"
          label="Main image"
          hint="The wide image under the headings. A landscape image works best."
          path="imgHero"
          register={register}
          errors={errors}
          previewValue={savedImages?.imgHero}
          previewAlt="About us hero"
        />
      </div>
    </EditorSection>
  );
};

export default AboutUsSection;
