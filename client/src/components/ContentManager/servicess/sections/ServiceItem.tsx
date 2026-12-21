import { useId } from "react";
import { liveUrl } from "../../../../config/site";
import { confirm } from "../../../../utils/confirm";
import { Icon } from "../../../ui/Icon";
import { useServiceName } from "../useServiceName";
import CheckoutNameCheck from "./CheckoutNameCheck";
import GetStarted from "./GetStarted";
import PageBasics from "./PageBasics";
import Pricing from "./Pricing";
import ServiceProcess from "./ServiceProcess";
import type { ServiceSectionProps } from "./ServicesProps";
import Statics from "./Statics";
import TextAndImage from "./TextAndImage";
import WhatYouGet from "./WhatYouGet";
import WhyChooseUs from "./WhyChooseUs";

type ServiceItemProps = ServiceSectionProps & {
  /** Only the selected service is shown. */
  selected: boolean;
  /** Slugs of the services that are saved, so their pages exist. */
  savedSlugs: (string | undefined)[];
  onRemove: () => void;
};

/**
 * Everything on one service's page. Unselected services stay mounted and are
 * only hidden: a newly chosen image lives in its file input until it is saved,
 * so unmounting the panel would lose it.
 */
const ServiceItem = ({
  index,
  register,
  errors,
  control,
  selected,
  savedSlugs,
  onRemove,
}: ServiceItemProps) => {
  const headingId = useId();
  const { name, slug } = useServiceName(control, index);
  const isLive = slug !== "" && savedSlugs.includes(slug);

  const sectionProps = { index, register, errors, control };

  const handleRemove = async () => {
    const confirmed = await confirm({
      title: `Remove "${name}"?`,
      message: isLive
        ? "When you save, this service's page is taken off the website and everything in it is deleted. Until you save, Discard brings it back."
        : "This service has not been saved yet, so nothing changes on the website.",
      confirmLabel: "Remove service",
      tone: "danger",
    });
    if (confirmed) onRemove();
  };

  return (
    <section aria-labelledby={headingId} hidden={!selected}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-1 pt-2 pb-3">
        <div className="min-w-0">
          <h2
            id={headingId}
            className="m-0 truncate text-lg font-semibold text-cms-text"
          >
            {name}
          </h2>
          {isLive ? (
            <a
              href={liveUrl(`/service/${encodeURIComponent(slug)}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="cms-link mt-0.5 text-sm"
            >
              View live page
              <Icon name="external" size={14} />
            </a>
          ) : (
            <p className="m-0 mt-0.5 text-sm text-cms-text-subtle">
              {slug
                ? "This page address is not live yet. It goes live when you save."
                : "Not on the website yet. Give it a page address below, then save."}
            </p>
          )}
        </div>

        <button
          type="button"
          className="cms-btn-danger cms-btn-sm"
          onClick={handleRemove}
        >
          <Icon name="trash" size={14} />
          Remove service
        </button>
      </div>

      {selected && <CheckoutNameCheck control={control} index={index} />}

      <div className="space-y-3">
        {/* In the order the sections appear on the service's page. */}
        <PageBasics {...sectionProps} />
        <Pricing {...sectionProps} />
        <ServiceProcess {...sectionProps} />
        <TextAndImage
          {...sectionProps}
          sectionName="WhatData"
          title="What is it?"
          description="A short explanation of what the service is, shown next to an image."
        />
        <TextAndImage
          {...sectionProps}
          sectionName="WhoData"
          title="Who needs it?"
          description="A short explanation of who the service is for, shown next to an image."
        />
        <WhatYouGet {...sectionProps} />
        <WhyChooseUs {...sectionProps} />
        <Statics {...sectionProps} />
        <GetStarted {...sectionProps} />
      </div>
    </section>
  );
};

export default ServiceItem;
