import type { FaqSectionProps } from "./FaqProps";
import { EditorSection } from "../../shared/EditorSection";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";

const HeroSection = ({ register, errors }: FaqSectionProps) => {
  return (
    <EditorSection
      title="Hero"
      description="The banner at the top of the FAQs page: heading, intro text and the link to the contact page."
      defaultOpen
    >
      <div className="cms-field-grid">
        <RhfTextInput
          label="Heading"
          path="heading"
          register={register}
          errors={errors}
          containerClassName="md:col-span-2"
        />
        <RhfTextarea
          label="Description"
          path="description"
          register={register}
          errors={errors}
          containerClassName="md:col-span-2"
        />
        <RhfTextInput
          label="Link text"
          hint="Shown right after the description as a link to the Contact us page, e.g. Chat to our friendly team"
          path="link"
          register={register}
          errors={errors}
        />
      </div>
    </EditorSection>
  );
};

export default HeroSection;
