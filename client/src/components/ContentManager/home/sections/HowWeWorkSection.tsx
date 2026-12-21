import type { Path } from "react-hook-form";
import type { FormValues } from "../home-form.types";
import type { HomeSectionProps } from "./section-props.types";
import { EditorSection } from "../../shared/EditorSection";
import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";

type StepFields = {
  number: Path<FormValues>;
  icon: Path<FormValues>;
  title: Path<FormValues>;
  description: Path<FormValues>;
  /** Key of this step's saved icon in `savedImages`. */
  imageKey: string;
};

// The page always has exactly three steps; each has its own field names.
const STEPS: StepFields[] = [
  {
    number: "howWeWork.one",
    icon: "howWeWork.oneIcon",
    title: "howWeWork.title",
    description: "howWeWork.description",
    imageKey: "howWeWorkIcon_0",
  },
  {
    number: "howWeWork.two",
    icon: "howWeWork.twoIcon",
    title: "howWeWork.titleTwo",
    description: "howWeWork.descriptionTwo",
    imageKey: "howWeWorkIcon_1",
  },
  {
    number: "howWeWork.three",
    icon: "howWeWork.threeIcon",
    title: "howWeWork.threeTitle",
    description: "howWeWork.threeDescription",
    imageKey: "howWeWorkIcon_2",
  },
];

const HowWeWorkSection = ({
  register,
  errors,
  savedImages,
}: HomeSectionProps) => {
  return (
    <EditorSection
      title="How we work"
      description="The three-step process and the lines that connect the steps."
    >
      <RhfTextInput
        label="Heading"
        path="howWeWork.heading"
        register={register}
        errors={errors}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        {STEPS.map((step, index) => (
          <div key={step.number} className="cms-subsection">
            <h3 className="cms-subsection-title">Step {index + 1}</h3>
            <RhfTextInput
              label="Step number"
              hint="The number shown on the step, e.g. 01"
              path={step.number}
              register={register}
              errors={errors}
            />
            <RhfTextInput
              label="Title"
              path={step.title}
              register={register}
              errors={errors}
            />
            <RhfTextarea
              label="Description"
              path={step.description}
              register={register}
              errors={errors}
            />
            <RhfImageUploadField
              id={`howWeWork-icon-${index + 1}`}
              label="Icon"
              path={step.icon}
              register={register}
              errors={errors}
              previewValue={savedImages?.[step.imageKey]}
              previewAlt={`Step ${index + 1} icon`}
            />
          </div>
        ))}
      </div>

      <div className="cms-field-grid">
        <RhfImageUploadField
          id="howWeWork-lineOne"
          label="Connector line 1"
          hint="The line drawn between steps 1 and 2."
          path="howWeWork.lineOne"
          register={register}
          errors={errors}
          previewValue={savedImages?.lineOne}
          previewAlt="Connector line 1"
        />
        <RhfImageUploadField
          id="howWeWork-lineTwo"
          label="Connector line 2"
          hint="The line drawn between steps 2 and 3."
          path="howWeWork.lineTwo"
          register={register}
          errors={errors}
          previewValue={savedImages?.lineTwo}
          previewAlt="Connector line 2"
        />
      </div>
    </EditorSection>
  );
};

export default HowWeWorkSection;
