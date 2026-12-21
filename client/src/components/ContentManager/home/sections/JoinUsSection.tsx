import type { HomeSectionProps } from "./section-props.types";
import { EditorSection } from "../../shared/EditorSection";
import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfTextarea from "../../shared/RhfTextarea";

const JoinUsSection = ({ register, errors, savedImages }: HomeSectionProps) => {
  return (
    <EditorSection
      title="Join us banner"
      description="The call-to-action banner near the bottom of the page."
    >
      <div className="cms-field-grid">
        <RhfTextarea
          label="Heading"
          hint="Shown over the background image, above the contact button."
          path="joinUs.heading"
          register={register}
          errors={errors}
          rows={2}
        />
        <RhfImageUploadField
          id="joinUs-bgimg"
          label="Background image"
          path="joinUs.bgimg"
          register={register}
          errors={errors}
          previewValue={savedImages?.joinUsBgImage}
          previewAlt="Join us background"
        />
      </div>
    </EditorSection>
  );
};

export default JoinUsSection;
