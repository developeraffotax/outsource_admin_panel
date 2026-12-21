import { useFieldArray, useWatch } from "react-hook-form";
import type { FaqSectionProps } from "./FaqProps";
import { EditorSection } from "../../shared/EditorSection";
import { Repeater, RepeaterItem } from "../../shared/Repeater";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";

const GeneralQuiz = ({ register, errors, control }: FaqSectionProps) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "generalQuiz",
  });

  const questions = useWatch({ control, name: "generalQuiz" });

  return (
    <EditorSection
      title="Questions"
      description="The list of questions and answers on the FAQs page."
    >
      <Repeater
        title="Questions"
        description="Shown on the page in this order."
        count={fields.length}
        addLabel="Add question"
        onAdd={() => append({ service: "", description: "" })}
        emptyText="No questions yet."
      >
        {fields.map((field, index) => (
          <RepeaterItem
            key={field.id}
            index={index}
            title={questions?.[index]?.service}
            fallbackTitle={`Question ${index + 1}`}
            itemName="question"
            onRemove={() => remove(index)}
          >
            {/* The saved field names are historical: `service` holds the
                question and `description` the answer. */}
            <RhfTextInput
              label="Question"
              path={`generalQuiz.${index}.service`}
              register={register}
              errors={errors}
            />
            <RhfTextarea
              label="Answer"
              path={`generalQuiz.${index}.description`}
              register={register}
              errors={errors}
              rows={4}
            />
          </RepeaterItem>
        ))}
      </Repeater>
    </EditorSection>
  );
};

export default GeneralQuiz;
