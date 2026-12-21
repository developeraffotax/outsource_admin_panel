import { useState } from "react";
import { flushSync } from "react-dom";
import { useFieldArray, useForm, type FieldErrors } from "react-hook-form";
import { EmptyState } from "../../ui/EmptyState";
import { EditorForm } from "../shared/EditorForm";
import { EditorPage } from "../shared/EditorPage";
import { useContentLoader } from "../shared/useContentLoader";
import { useSaveContent } from "../shared/useSaveContent";
import ServiceItem from "./sections/ServiceItem";
import type { ServicesForm } from "./sections/ServicesProps";
import ServicePicker from "./ServicePicker";
import {
  appendServicesImages,
  buildServicesTextData,
  createEmptyService,
  findRemovedSlugs,
  type ExistingService,
} from "./services-form.helpers";

const CONTENT_PATH = "/api/content/services";

const hasServices = (content: unknown): content is ExistingService[] =>
  Array.isArray(content) && content.length > 0;

// Keys for the service panels (see `serviceKeys` below).
let lastPanelKey = 0;
const newPanelKey = () => {
  lastPanelKey += 1;
  return `service-panel-${lastPanelKey}`;
};

const Servicess = () => {
  // What is saved right now: tells which services are live on the website,
  // and which ones a save has to delete.
  const [savedServices, setSavedServices] = useState<ExistingService[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [panelKeys, setPanelKeys] = useState<string[]>([]);

  const methods = useForm<ServicesForm>({ defaultValues: { services: [] } });
  const {
    control,
    register,
    reset,
    formState: { errors },
  } = methods;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "services",
  });

  // One React key per service panel. `field.id` cannot be the key: it changes
  // every time the form is refilled, so saving would remount every panel and
  // close the section being edited. These keys only change when a service is
  // added or removed. (`field.id` covers a service that Discard brings back.)
  const serviceKeys = fields.map(
    (field, index) => panelKeys[index] ?? field.id,
  );
  const activeIndex = Math.min(selectedIndex, fields.length - 1);
  const savedSlugs = savedServices.map((service) => service.slug);

  // Fills the form from saved content: on first load and again after a save,
  // so the form always mirrors what is live (and counts as "no changes").
  const applyContent = (content: ExistingService[]) => {
    setSavedServices(content);
    // The form is filled with the raw content: an image field holds the saved
    // URL until a new file is chosen, hence the cast to the form's types.
    reset({ services: content as unknown as ServicesForm["services"] });
    setPanelKeys(
      content.map((_, index) => serviceKeys[index] ?? newPanelKey()),
    );
  };

  const { status, retry } = useContentLoader<ExistingService[]>(
    CONTENT_PATH,
    (content) => {
      if (hasServices(content)) applyContent(content);
    },
  );
  const { saving, save } = useSaveContent();

  const onSubmit = async (data: ServicesForm) => {
    const formData = new FormData();
    // All text goes as JSON; images follow under indexed field names.
    formData.append("services", JSON.stringify(buildServicesTextData(data)));
    appendServicesImages(formData, data);
    // The server keeps every service it is not told to delete, so removing one
    // here only takes effect because its slug is named.
    formData.append(
      "removedSlugs",
      JSON.stringify(findRemovedSlugs(savedServices, data)),
    );

    const result = await save<ExistingService[]>(
      CONTENT_PATH,
      formData,
      "Services",
    );
    if (!result.ok) return;

    const content = result.content;
    if (!hasServices(content)) return;

    // Rendered before this returns: EditorForm re-opens the rows that were open
    // on the next frame, which is too early unless the refilled rows exist.
    flushSync(() => {
      applyContent(content);
      // Stay on the service that was being edited.
      setSelectedIndex((current) => {
        const slug = data.services[current]?.slug;
        const savedIndex = slug
          ? content.findIndex((service) => service.slug === slug)
          : -1;
        return savedIndex >= 0
          ? savedIndex
          : Math.min(current, content.length - 1);
      });
    });
  };

  // Only one service is on screen, so an invalid field may be in a hidden one.
  // Show that service before EditorForm scrolls to the field.
  const showServiceWithError = (formErrors: FieldErrors<ServicesForm>) => {
    const list = formErrors.services;
    if (!Array.isArray(list)) return;
    const index = list.findIndex(Boolean);
    if (index >= 0) flushSync(() => setSelectedIndex(index));
  };

  const addService = () => {
    append(createEmptyService());
    setPanelKeys([...serviceKeys, newPanelKey()]);
    setSelectedIndex(fields.length);
  };

  const removeService = (index: number) => {
    remove(index);
    setPanelKeys(serviceKeys.filter((_, keyIndex) => keyIndex !== index));
    // Show the service that takes its place, or the new last one.
    setSelectedIndex(Math.max(0, Math.min(index, fields.length - 2)));
  };

  return (
    <EditorPage
      title="Services"
      description="Every service has its own page on the website. Choose a service to edit its page. Changes go live when you save."
      livePath="/services"
      status={status}
      onRetry={retry}
    >
      <EditorForm
        methods={methods}
        onSubmit={onSubmit}
        saving={saving}
        onInvalid={showServiceWithError}
      >
        <ServicePicker
          control={control}
          serviceKeys={serviceKeys}
          selectedIndex={activeIndex}
          onSelect={setSelectedIndex}
          onAdd={addService}
        />

        {fields.length === 0 ? (
          <div className="cms-card">
            <EmptyState
              icon="services"
              title="No services yet"
              text="Add a service to create its page on the website."
            />
          </div>
        ) : (
          <div>
            {serviceKeys.map((key, index) => (
              <ServiceItem
                key={key}
                index={index}
                register={register}
                errors={errors}
                control={control}
                selected={index === activeIndex}
                savedSlugs={savedSlugs}
                onRemove={() => removeService(index)}
              />
            ))}
          </div>
        )}
      </EditorForm>
    </EditorPage>
  );
};

export default Servicess;
