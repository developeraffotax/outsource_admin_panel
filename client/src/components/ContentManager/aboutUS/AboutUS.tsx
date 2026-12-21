import { useState } from "react";
import { useForm } from "react-hook-form";
import type { FormValues } from "./about-Form.types";
import type { SavedImages } from "./sections/AboutUsProp";
import AboutUsSection from "./sections/AboutUsSection";
import OurStory from "./sections/OurStory";
import OurValue from "./sections/OurValue";
import { EditorForm } from "../shared/EditorForm";
import { EditorPage } from "../shared/EditorPage";
import { useContentLoader } from "../shared/useContentLoader";
import { useSaveContent } from "../shared/useSaveContent";
import {
  buildAboutUsFormData,
  mapAboutUsFormDefaults,
  mapAboutUsSavedImages,
} from "./aboutUS.helpers";

// Shape of the saved content, as the helpers read it.
type AboutUsContent = Parameters<typeof mapAboutUsFormDefaults>[0];

const AboutUS = () => {
  // Saved image URLs by backend field name: shown as previews, and sent back
  // on save so images that were not replaced are kept.
  const [savedImages, setSavedImages] = useState<SavedImages>({});

  const methods = useForm<FormValues>({
    defaultValues: mapAboutUsFormDefaults({}),
  });
  const {
    control,
    register,
    reset,
    formState: { errors },
  } = methods;

  // Fills the form from saved content: on first load and again after a save,
  // so the form always mirrors what is live (and counts as "no changes").
  const applyContent = (content: AboutUsContent | null | undefined) => {
    if (!content || Object.keys(content).length === 0) return;
    setSavedImages(mapAboutUsSavedImages(content));
    reset(mapAboutUsFormDefaults(content));
  };

  const { status, retry } = useContentLoader<AboutUsContent | null>(
    "/api/content/about-us",
    applyContent,
  );
  const { saving, save } = useSaveContent();

  const onSubmit = async (data: FormValues) => {
    const result = await save<AboutUsContent>(
      "/api/content/about-us",
      buildAboutUsFormData(data, savedImages),
      "About us",
    );
    if (result.ok) applyContent(result.content);
  };

  const sectionProps = { register, errors, control, savedImages };

  return (
    <EditorPage
      title="About us"
      description="Edit the text and images on the website's About us page. Changes go live when you save."
      livePath="/aboutus"
      status={status}
      onRetry={retry}
    >
      <EditorForm methods={methods} onSubmit={onSubmit} saving={saving}>
        <AboutUsSection {...sectionProps} />
        <OurStory {...sectionProps} />
        <OurValue {...sectionProps} />
      </EditorForm>
    </EditorPage>
  );
};

export default AboutUS;
