import { useState } from "react";
import { useForm } from "react-hook-form";
import type { FormValues } from "./Faq.types";
import type { SavedImages } from "./sections/FaqProps";
import BookACall from "./sections/BookACall";
import GeneralQuiz from "./sections/GeneralQuiz";
import HeroSection from "./sections/HeroSection";
import { EditorForm } from "../shared/EditorForm";
import { EditorPage } from "../shared/EditorPage";
import { useContentLoader } from "../shared/useContentLoader";
import { useSaveContent } from "../shared/useSaveContent";

// Shape of the saved content returned by the backend (images are URL strings).
type FaqContent = {
  heading?: string;
  description?: string;
  link?: string;
  generalQuiz?: { service?: string; description?: string }[];
  bookACall?: { heading?: string; description?: string; img?: string };
};

// Saved content → form values. The image is left out: it stays a saved URL
// until a new file is chosen.
const mapFaqFormDefaults = (content: FaqContent) => ({
  heading: content.heading ?? "",
  description: content.description ?? "",
  link: content.link ?? "",
  generalQuiz: (content.generalQuiz ?? []).map((item) => ({
    service: item.service ?? "",
    description: item.description ?? "",
  })),
  bookACall: {
    heading: content.bookACall?.heading ?? "",
    description: content.bookACall?.description ?? "",
  },
});

const Faq = () => {
  // Saved image URLs: shown as previews, and sent back on save so an image
  // that was not replaced is kept.
  const [savedImages, setSavedImages] = useState<SavedImages>({});

  const methods = useForm<FormValues>({
    defaultValues: mapFaqFormDefaults({}),
  });
  const {
    control,
    register,
    reset,
    formState: { errors },
  } = methods;

  // Fills the form from saved content: on first load and again after a save,
  // so the form always mirrors what is live (and counts as "no changes").
  const applyContent = (content: FaqContent | null | undefined) => {
    if (!content || Object.keys(content).length === 0) return;
    setSavedImages({ bookACallImg: content.bookACall?.img });
    reset(mapFaqFormDefaults(content));
  };

  const { status, retry } = useContentLoader<FaqContent | null>(
    "/api/content/faq",
    applyContent,
  );
  const { saving, save } = useSaveContent();

  const onSubmit = async (data: FormValues) => {
    const formData = new FormData();

    // Hero fields
    formData.append("heading", data.heading);
    formData.append("description", data.description);
    formData.append("link", data.link);

    // generalQuiz: no images, sent as JSON
    if (data.generalQuiz?.length) {
      formData.append("generalQuiz", JSON.stringify(data.generalQuiz));
    }

    // bookACall
    formData.append("bookACallHeading", data.bookACall.heading);
    formData.append("bookACallDescription", data.bookACall.description);
    if (data.bookACall.img && data.bookACall.img.length > 0) {
      formData.append("bookACallImg", data.bookACall.img[0]);
    } else if (savedImages.bookACallImg) {
      formData.append("bookACallImg", savedImages.bookACallImg);
    }

    const result = await save<FaqContent>("/api/content/faq", formData, "FAQs");
    if (result.ok) applyContent(result.content);
  };

  const sectionProps = { register, errors, control, savedImages };

  return (
    <EditorPage
      title="FAQs"
      description="Edit the questions and answers on the website's FAQs page. Changes go live when you save."
      livePath="/faqs"
      status={status}
      onRetry={retry}
    >
      <EditorForm methods={methods} onSubmit={onSubmit} saving={saving}>
        <HeroSection {...sectionProps} />
        <GeneralQuiz {...sectionProps} />
        <BookACall {...sectionProps} />
      </EditorForm>
    </EditorPage>
  );
};

export default Faq;
