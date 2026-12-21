import type { HomeSectionProps } from "./section-props.types";
import { EditorSection } from "../../shared/EditorSection";
import RhfTextInput from "../../shared/RhfTextInput";

const TopbarSection = ({ register, errors }: HomeSectionProps) => {
  return (
    <EditorSection
      title="Top bar contact details"
      description="The email address and phone numbers in the bar above the menu."
    >
      <div className="cms-field-grid">
        <RhfTextInput
          label="Email address"
          path="topbar.email"
          register={register}
          errors={errors}
          placeholder="info@example.co.uk"
          inputMode="email"
        />
        <RhfTextInput
          label="Phone number"
          path="topbar.number"
          register={register}
          errors={errors}
          placeholder="+44 1234 567890"
          inputMode="tel"
        />
        <RhfTextInput
          label="Emergency number"
          path="topbar.eNumber"
          register={register}
          errors={errors}
          placeholder="+44 1234 567890"
          inputMode="tel"
        />
      </div>
    </EditorSection>
  );
};

export default TopbarSection;
