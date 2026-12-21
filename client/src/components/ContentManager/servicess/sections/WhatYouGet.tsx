import { useFieldArray, useWatch } from "react-hook-form";
import { EditorSection } from "../../shared/EditorSection";
import { Repeater, RepeaterItem } from "../../shared/Repeater";
import RhfTextInput from "../../shared/RhfTextInput";
import CardFields from "./CardFields";
import { liveRows } from "./liveRows";
import type { ServiceSectionProps } from "./ServicesProps";

const WhatYouGet = ({
  index,
  register,
  control,
  errors,
}: ServiceSectionProps) => {
  const path = `services.${index}.WhatYouGet` as const;

  const { fields, append, remove } = useFieldArray({
    control,
    name: `${path}.card`,
  });
  const cards = useWatch({ control, name: `${path}.card` });
  const rows = liveRows(fields, cards);

  return (
    <EditorSection
      title="What you get"
      description="The block of cards that lists what is included in this service."
    >
      <RhfTextInput
        label="Heading"
        path={`${path}.heading`}
        register={register}
        errors={errors}
      />

      <Repeater
        title="Cards"
        count={rows.length}
        addLabel="Add card"
        onAdd={() => append({ img: undefined, title: "", description: "" })}
        emptyText="No cards yet."
      >
        {rows.map((field, cardIndex) => (
          <RepeaterItem
            key={field.id}
            index={cardIndex}
            title={cards?.[cardIndex]?.title}
            fallbackTitle={`Card ${cardIndex + 1}`}
            itemName="card"
            onRemove={() => remove(cardIndex)}
          >
            <CardFields
              path={`${path}.card.${cardIndex}`}
              register={register}
              errors={errors}
            />
          </RepeaterItem>
        ))}
      </Repeater>
    </EditorSection>
  );
};

export default WhatYouGet;
