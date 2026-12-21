import { EditorSection } from "../../shared/EditorSection";
import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";
import type { ServiceSectionProps } from "./ServicesProps";

type TextAndImageProps = ServiceSectionProps & {
  /** Which saved block this edits: "What is it?" or "Who needs it?". */
  sectionName: "WhatData" | "WhoData";
  title: string;
  description: string;
};

/** A heading, two paragraphs and an image: the page has two of these blocks. */
const TextAndImage = ({
  index,
  register,
  errors,
  sectionName,
  title,
  description,
}: TextAndImageProps) => {
  const path = `services.${index}.${sectionName}`;

  return (
    <EditorSection title={title} description={description}>
      <div className="cms-field-grid">
        <RhfTextInput
          label="Heading"
          path={`${path}.heading`}
          register={register}
          errors={errors}
        />
        <RhfImageUploadField
          label="Image"
          path={`${path}.img`}
          register={register}
          errors={errors}
          previewAlt={title}
        />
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

export default TextAndImage;
