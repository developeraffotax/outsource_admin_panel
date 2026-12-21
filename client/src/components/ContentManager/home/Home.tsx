import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import type { SavedImages } from "./sections/section-props.types";
import type { FormValues } from "./home-form.types";
import ClientsTestimonialSection from "./sections/ClientsTestimonialSection";
import HeroSection from "./sections/HeroSection";
import HowWeWorkSection from "./sections/HowWeWorkSection";
import JoinUsSection from "./sections/JoinUsSection";
import ServiceSection from "./sections/ServiceSection";
import TopbarSection from "./sections/TopbarSection";
import WhyOutsourceSection from "./sections/WhyOutsourceSection";
import { EditorForm } from "../shared/EditorForm";
import { EditorPage } from "../shared/EditorPage";
import { useContentLoader } from "../shared/useContentLoader";
import { useSaveContent } from "../shared/useSaveContent";
import {
  buildHomeFormData,
  createHomeDefaultValues,
  mapHomeFormDefaults,
  mapHomeSavedImages,
  type BackendContent,
} from "./home.helpers";

const Home = () => {
  const [savedImages, setSavedImages] = useState<SavedImages>({});
  // The raw saved content, so unchanged image URLs survive a save.
  const existingContent = useRef<BackendContent>({});

  const methods = useForm<FormValues>({
    defaultValues: createHomeDefaultValues(),
  });
  const {
    control,
    register,
    reset,
    formState: { errors },
  } = methods;

  // Fills the form from saved content: on first load and again after a save,
  // so the form always mirrors what is live (and counts as "no changes").
  const applyContent = (content: BackendContent | undefined) => {
    if (!content || Object.keys(content).length === 0) return;
    existingContent.current = content;
    setSavedImages(mapHomeSavedImages(content));
    reset(mapHomeFormDefaults(content));
  };

  const { status, retry } = useContentLoader<BackendContent>(
    "/api/content/home",
    applyContent,
  );
  const { saving, save } = useSaveContent();

  const onSubmit = async (data: FormValues) => {
    const result = await save<BackendContent>(
      "/api/content/home",
      buildHomeFormData(data, existingContent.current),
      "Homepage",
    );
    if (result.ok) applyContent(result.content);
  };

  const sectionProps = { register, errors, control, savedImages };

  return (
    <EditorPage
      title="Homepage"
      description="Edit the text and images on the website's homepage. Changes go live when you save."
      livePath="/"
      status={status}
      onRetry={retry}
    >
      <EditorForm methods={methods} onSubmit={onSubmit} saving={saving}>
        <HeroSection {...sectionProps} />
        <WhyOutsourceSection {...sectionProps} />
        <ServiceSection {...sectionProps} />
        <HowWeWorkSection {...sectionProps} />
        <ClientsTestimonialSection {...sectionProps} />
        <TopbarSection {...sectionProps} />
        <JoinUsSection {...sectionProps} />
      </EditorForm>
    </EditorPage>
  );
};

export default Home;
