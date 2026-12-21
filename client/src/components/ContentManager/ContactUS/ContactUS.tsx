import { useState } from "react";
import { useForm } from "react-hook-form";
import type { FormValues } from "./Conact-Form.types";
import type { SavedImages } from "./sections/ConatctUsProps";
import GetInTouch from "./sections/GetInTouch";
import Hero from "./sections/Hero";
import { EditorForm } from "../shared/EditorForm";
import { EditorPage } from "../shared/EditorPage";
import { useContentLoader } from "../shared/useContentLoader";
import { useSaveContent } from "../shared/useSaveContent";
import {
  buildContactFormData,
  mapContactFormDefaults,
  mapContactSavedImages,
} from "./contactUS.helpers";

// Shape of the saved content, as the helpers read it.
type ContactUsContent = Parameters<typeof mapContactFormDefaults>[0];

const ContactUS = () => {
  // Saved image URLs by backend field name: shown as previews, and sent back
  // on save so images that were not replaced are kept.
  const [savedImages, setSavedImages] = useState<SavedImages>({});

  const methods = useForm<FormValues>({
    defaultValues: mapContactFormDefaults({}),
  });
  const {
    control,
    register,
    reset,
    formState: { errors },
  } = methods;

  // Fills the form from saved content: on first load and again after a save,
  // so the form always mirrors what is live (and counts as "no changes").
  const applyContent = (content: ContactUsContent | null | undefined) => {
    if (!content || Object.keys(content).length === 0) return;
    setSavedImages(mapContactSavedImages(content));
    reset(mapContactFormDefaults(content));
  };

  const { status, retry } = useContentLoader<ContactUsContent | null>(
    "/api/content/contact-us",
    applyContent,
  );
  const { saving, save } = useSaveContent();

  const onSubmit = async (data: FormValues) => {
    const result = await save<ContactUsContent>(
      "/api/content/contact-us",
      buildContactFormData(data, savedImages),
      "Contact us",
    );
    if (result.ok) applyContent(result.content);
  };

  const sectionProps = { register, errors, control, savedImages };

  return (
    <EditorPage
      title="Contact us"
      description="Edit the intro and the contact methods on the website's Contact us page. Changes go live when you save."
      livePath="/contactUs"
      status={status}
      onRetry={retry}
    >
      <EditorForm methods={methods} onSubmit={onSubmit} saving={saving}>
        <Hero {...sectionProps} />
        <GetInTouch {...sectionProps} />
      </EditorForm>
    </EditorPage>
  );
};

export default ContactUS;
