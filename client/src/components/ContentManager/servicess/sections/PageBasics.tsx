import { EditorSection } from "../../shared/EditorSection";
import RhfImageUploadField from "../../shared/RhfImageUploadField";
import RhfTextInput from "../../shared/RhfTextInput";
import RhfTextarea from "../../shared/RhfTextarea";
import type { ServiceSectionProps, ServicesForm } from "./ServicesProps";

const PAGE_ADDRESS = /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/;

/** The page address is what the website and the database know a service by. */
const checkPageAddress = (value: unknown, form: ServicesForm) => {
  const address = typeof value === "string" ? value.trim() : "";
  if (!address) {
    return "Give this service a page address, for example vat-returns.";
  }
  if (!PAGE_ADDRESS.test(address)) {
    return "Use only letters, numbers and hyphens, with no spaces. For example: vat-returns.";
  }

  const sameAddress = form.services.filter(
    (service) =>
      typeof service.slug === "string" &&
      service.slug.trim().toLowerCase() === address.toLowerCase(),
  );
  return sameAddress.length > 1
    ? "Another service already uses this page address."
    : true;
};

const PageBasics = ({ index, register, errors }: ServiceSectionProps) => {
  const path = `services.${index}`;

  return (
    <EditorSection
      title="Page basics and hero"
      description="The page's web address and the banner at the top: heading, intro text, button and images."
      defaultOpen
    >
      <RhfTextInput
        label="Page address"
        hint="The last part of the page's link, after /service/. Use letters, numbers and hyphens, with no spaces. Changing it moves the page: when you save, the old link stops working, so avoid it once the page is live."
        path={`${path}.slug`}
        register={register}
        errors={errors}
        registerOptions={{ validate: checkPageAddress }}
      />

      <fieldset className="min-w-0">
        <legend className="cms-label">Main heading</legend>
        <p className="cms-hint mt-0 mb-3">
          Written in three parts so the middle part can be shown in the
          highlight colour.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <RhfTextInput
            label="First part"
            path={`${path}.title`}
            register={register}
            errors={errors}
          />
          <RhfTextInput
            label="Highlighted part"
            hint="Also used as this service's name in the editor."
            path={`${path}.titleHighlight`}
            register={register}
            errors={errors}
          />
          <RhfTextInput
            label="Last part (sub-heading)"
            path={`${path}.subtitle`}
            register={register}
            errors={errors}
          />
        </div>
      </fieldset>

      <div className="cms-field-grid">
        <RhfTextarea
          label="Intro paragraph 1"
          path={`${path}.description`}
          register={register}
          errors={errors}
        />
        <RhfTextarea
          label="Intro paragraph 2"
          path={`${path}.descriptiontwo`}
          register={register}
          errors={errors}
        />
        <RhfTextInput
          label="Button text"
          hint='Not used at the moment: the button on the page always reads "Get Started Now".'
          path={`${path}.buttonText`}
          register={register}
          errors={errors}
        />
      </div>

      <div className="cms-field-grid">
        <RhfImageUploadField
          label="Hero image"
          hint="The picture shown beside the heading."
          path={`${path}.img`}
          register={register}
          errors={errors}
          previewAlt="Hero image"
        />
        <RhfImageUploadField
          label="Background image"
          hint="Not used at the moment: the page shows a plain background."
          path={`${path}.bgimg`}
          register={register}
          errors={errors}
          previewAlt="Hero background"
        />
      </div>
    </EditorSection>
  );
};

export default PageBasics;
