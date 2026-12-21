import type { IService } from "../../models/Service.model.js";
import { serviceSchemaZod } from "../../models/Service.model.js";
import { parseJsonField, pickImageUrl } from "./shared.js";

export type ServiceRaw = {
  slug?: string;
  title?: string;
  titleHighlight?: string;
  subtitle?: string;
  description?: string;
  descriptiontwo?: string;
  buttonText?: string;
  img?: string;
  bgimg?: string;
  WhatYouGet?: {
    heading?: string;
    card?: { img?: string; title?: string; description?: string }[];
  };
  ServiceProcess?: {
    heading?: string;
    highlightheading?: string;
    stepCard?: { imgSrc?: string; title?: string; description?: string }[];
  };
  GetStarted?: {
    heading?: string;
    descriptionone?: string;
    descriptiontwo?: string;
  };
  WhyChooseUs?: {
    heading?: string;
    img?: string;
    card?: { img?: string; title?: string; description?: string }[];
  };
  statics?: {
    heading?: string;
    description?: string;
    img?: string;
    card?: { img?: string; title?: string; description?: string }[];
  };
  WhatData?: {
    heading?: string;
    descriptionone?: string;
    descriptiontwo?: string;
    img?: string;
  };
  WhoData?: {
    heading?: string;
    descriptionone?: string;
    descriptiontwo?: string;
    img?: string;
  };
  Pricing?: {
    config?: {
      eyebrow?: string;
      title?: string;
      description?: string;
    };
    plans?: {
      id?: string;
      name?: string;
      checkoutName?: string;
      price?: number | string;
      currency?: string;
      description?: string;
      billingCycle?: string;
      isPopular?: boolean;
      features?: {
        text?: string;
        included?: boolean;
      }[];
    }[];
  };
};

function normalizeOptionalNumber(value: unknown): number | undefined {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

export function parseServiceRows(value: unknown): ServiceRaw[] {
  return parseJsonField<ServiceRaw>(value);
}

/**
 * `index` is the service's position in the submitted list: it is only used for
 * the names of the uploaded files (`img_2`, `whatYouGetCardImg_2_0`).
 * `oldSvc` is the saved service with the same slug, if there is one.
 *
 * A card keeps the image URL the form sent with it. It is deliberately not
 * looked up in `oldSvc` by position: when a card is removed, the cards after
 * it move up one place and would each take over the wrong image.
 */
export function buildServiceContentData(
  svc: ServiceRaw,
  index: number,
  oldSvc: IService | undefined,
  fileUrl: (fieldName: string) => string | undefined,
): IService {
  const whatYouGetCard = (svc.WhatYouGet?.card ?? []).map((card, cardIndex) => {
    const img = pickImageUrl(
      fileUrl(`whatYouGetCardImg_${index}_${cardIndex}`),
      card.img,
    );

    return {
      ...card,
      ...(img && { img }),
    };
  });

  const serviceProcessStepCard = (svc.ServiceProcess?.stepCard ?? []).map(
    (step, stepIndex) => {
      const imgSrc = pickImageUrl(
        fileUrl(`serviceProcessStepImg_${index}_${stepIndex}`),
        step.imgSrc,
      );

      return {
        ...step,
        ...(imgSrc && { imgSrc }),
      };
    },
  );

  const whyChooseUsCard = (svc.WhyChooseUs?.card ?? []).map(
    (card, cardIndex) => {
      const img = pickImageUrl(
        fileUrl(`whyChooseUsCardImg_${index}_${cardIndex}`),
        card.img,
      );

      return {
        ...card,
        ...(img && { img }),
      };
    },
  );

  const staticsCard = (svc.statics?.card ?? []).map((card, cardIndex) => {
    const img = pickImageUrl(
      fileUrl(`staticsCardImg_${index}_${cardIndex}`),
      card.img,
    );

    return {
      ...card,
      ...(img && { img }),
    };
  });

  // One image per section: a new upload, else the URL the form sent, else the
  // saved one.
  const img = pickImageUrl(fileUrl(`img_${index}`), svc.img, oldSvc?.img);
  const bgimg = pickImageUrl(
    fileUrl(`bgimg_${index}`),
    svc.bgimg,
    oldSvc?.bgimg,
  );
  const whyChooseUsImg = pickImageUrl(
    fileUrl(`whyChooseUsImg_${index}`),
    svc.WhyChooseUs?.img,
    oldSvc?.WhyChooseUs?.img,
  );
  const staticsImg = pickImageUrl(
    fileUrl(`staticsImg_${index}`),
    svc.statics?.img,
    oldSvc?.statics?.img,
  );
  const whatDataImg = pickImageUrl(
    fileUrl(`whatDataImg_${index}`),
    svc.WhatData?.img,
    oldSvc?.WhatData?.img,
  );
  const whoDataImg = pickImageUrl(
    fileUrl(`whoDataImg_${index}`),
    svc.WhoData?.img,
    oldSvc?.WhoData?.img,
  );

  const pricingPlans = (svc.Pricing?.plans ?? oldSvc?.Pricing?.plans ?? []).map(
    (plan) => ({
      id: plan?.id,
      name: plan?.name,
      checkoutName: plan?.checkoutName,
      price: normalizeOptionalNumber(plan?.price),
      currency: plan?.currency,
      description: plan?.description,
      billingCycle: plan?.billingCycle,
      isPopular: plan?.isPopular,
      features: (plan?.features ?? []).map((feature) => ({
        text: feature?.text,
        included: feature?.included,
      })),
    }),
  );

  return serviceSchemaZod.parse({
    slug: svc.slug,
    title: svc.title,
    titleHighlight: svc.titleHighlight,
    subtitle: svc.subtitle,
    description: svc.description,
    descriptiontwo: svc.descriptiontwo,
    buttonText: svc.buttonText,
    ...(img && { img }),
    ...(bgimg && { bgimg }),
    WhatYouGet: {
      heading: svc.WhatYouGet?.heading,
      card: whatYouGetCard,
    },
    ServiceProcess: {
      heading: svc.ServiceProcess?.heading,
      highlightheading: svc.ServiceProcess?.highlightheading,
      stepCard: serviceProcessStepCard,
    },
    GetStarted: svc.GetStarted,
    WhyChooseUs: {
      heading: svc.WhyChooseUs?.heading,
      ...(whyChooseUsImg && { img: whyChooseUsImg }),
      card: whyChooseUsCard,
    },
    statics: {
      heading: svc.statics?.heading,
      description: svc.statics?.description,
      ...(staticsImg && { img: staticsImg }),
      card: staticsCard,
    },
    WhatData: {
      ...svc.WhatData,
      ...(whatDataImg && { img: whatDataImg }),
    },
    WhoData: {
      ...svc.WhoData,
      ...(whoDataImg && { img: whoDataImg }),
    },
    Pricing: {
      config: {
        eyebrow:
          svc.Pricing?.config?.eyebrow ?? oldSvc?.Pricing?.config?.eyebrow,
        title: svc.Pricing?.config?.title ?? oldSvc?.Pricing?.config?.title,
        description:
          svc.Pricing?.config?.description ??
          oldSvc?.Pricing?.config?.description,
      },
      plans: pricingPlans,
    },
  });
}
