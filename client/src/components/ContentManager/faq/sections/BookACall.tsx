import type { FaqSectionProps } from "./FaqProps";
import { EditorSection } from "../../shared/EditorSection";
import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";

const BookACall = ({ register, errors, savedImages }: FaqSectionProps) => {
  return (
    <EditorSection
      title="Book a call"
      description="The banner with the Contact us button at the bottom of the FAQs page. The same banner shows on the Contact us page."
    >
      <div className="cms-field-grid">
        <RhfTextInput
          label="Heading"
          path="bookACall.heading"
          register={register}
          errors={errors}
        />
        <RhfImageUploadField
          id="bookACall-img"
          label="Image"
          hint="Shown beside the text."
          path="bookACall.img"
          register={register}
          errors={errors}
          previewValue={savedImages?.bookACallImg}
          previewAlt="Book a call banner"
        />
        <RhfTextarea
          label="Description"
          path="bookACall.description"
          register={register}
          errors={errors}
          containerClassName="md:col-span-2"
        />
      </div>
    </EditorSection>
  );
};

export default BookACall;
