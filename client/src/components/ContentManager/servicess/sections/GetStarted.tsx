import { EditorSection } from "../../shared/EditorSection";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";
import type { ServiceSectionProps } from "./ServicesProps";

const GetStarted = ({ index, register, errors }: ServiceSectionProps) => {
  const path = `services.${index}.GetStarted`;

  return (
    <EditorSection
      title="Get started"
      description="The closing banner near the bottom of the page: a heading and two short paragraphs."
    >
      <RhfTextInput
        label="Heading"
        path={`${path}.heading`}
        register={register}
        errors={errors}
      />
      <div className="cms-field-grid">
        <RhfTextarea
          label="Paragraph 1"
          path={`${path}.descriptionone`}
          register={register}
          errors={errors}
        />
        <RhfTextarea
          label="Paragraph 2"
          path={`${path}.descriptiontwo`}
          register={register}
          errors={errors}
        />
      </div>
    </EditorSection>
  );
};

export default GetStarted;
