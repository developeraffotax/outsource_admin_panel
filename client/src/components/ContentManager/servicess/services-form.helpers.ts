import type { ServicesForm } from "./sections/ServicesProps";
import type {
  ImageValue,
  PricingConfig,
  PricingFeature,
  PricingPlan,
} from "./Services.type";

export type ExistingService = {
  slug?: string;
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
    config?: Partial<PricingConfig>;
    plans?: Array<
      Omit<Partial<PricingPlan>, "features"> & {
        features?: Array<Partial<PricingFeature>>;
      }
    >;
  };
};

export function parseOptionalNumber(value: unknown): number | undefined {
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

export function createEmptyPricingFeature(): PricingFeature {
  return {
    text: "",
    included: true,
  };
}

export function createEmptyPricingPlan(): PricingPlan {
  return {
    id: "",
    name: "",
    checkoutName: "",
    price: undefined,
    currency: "£",
    description: "",
    billingCycle: "",
    isPopular: false,
    features: [],
  };
}

export function createEmptyPricingConfig(): PricingConfig {
  return {
    eyebrow: "",
    title: "",
    description: "",
  };
}

/** The saved URL an image field still holds, if no new file was chosen. */
const savedImageUrl = (value: ImageValue | undefined): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

/** The new file chosen for an image field, if any. */
const chosenFile = (value: ImageValue | undefined): File | undefined =>
  value instanceof FileList && value.length > 0 ? value[0] : undefined;

/**
 * The text of every service, sent as one JSON field. An image is sent as the
 * URL its own field holds; a newly chosen file travels separately (see
 * `appendServicesImages`) and the server puts its URL in place.
 */
export function buildServicesTextData(data: ServicesForm) {
  return data.services.map((svc) => ({
    slug: svc.slug.trim(),
    title: svc.title,
    titleHighlight: svc.titleHighlight,
    subtitle: svc.subtitle,
    description: svc.description,
    descriptiontwo: svc.descriptiontwo,
    buttonText: svc.buttonText,
    img: savedImageUrl(svc.img),
    bgimg: savedImageUrl(svc.bgimg),
    WhatYouGet: {
      heading: svc.WhatYouGet?.heading,
      card: svc.WhatYouGet?.card?.map((c) => ({
        img: savedImageUrl(c.img),
        title: c.title,
        description: c.description,
      })),
    },
    ServiceProcess: {
      heading: svc.ServiceProcess?.heading,
      highlightheading: svc.ServiceProcess?.highlightheading,
      stepCard: svc.ServiceProcess?.stepCard?.map((s) => ({
        imgSrc: savedImageUrl(s.imgSrc),
        title: s.title,
        description: s.description,
      })),
    },
    GetStarted: svc.GetStarted,
    WhyChooseUs: {
      heading: svc.WhyChooseUs?.heading,
      img: savedImageUrl(svc.WhyChooseUs?.img),
      card: svc.WhyChooseUs?.card?.map((c) => ({
        img: savedImageUrl(c.img),
        title: c.title,
        description: c.description,
      })),
    },
    statics: {
      heading: svc.statics?.heading,
      description: svc.statics?.description,
      img: savedImageUrl(svc.statics?.img),
      card: svc.statics?.card?.map((c) => ({
        img: savedImageUrl(c.img),
        title: c.title,
        description: c.description,
      })),
    },
    WhatData: {
      heading: svc.WhatData?.heading,
      descriptionone: svc.WhatData?.descriptionone,
      descriptiontwo: svc.WhatData?.descriptiontwo,
      img: savedImageUrl(svc.WhatData?.img),
    },
    WhoData: {
      heading: svc.WhoData?.heading,
      descriptionone: svc.WhoData?.descriptionone,
      descriptiontwo: svc.WhoData?.descriptiontwo,
      img: savedImageUrl(svc.WhoData?.img),
    },
    Pricing: {
      config: {
        eyebrow: svc.Pricing?.config?.eyebrow,
        title: svc.Pricing?.config?.title,
        description: svc.Pricing?.config?.description,
      },
      plans: svc.Pricing?.plans?.map((plan) => ({
        id: plan.id,
        name: plan.name,
        checkoutName: plan.checkoutName,
        price: parseOptionalNumber(plan.price),
        currency: plan.currency,
        description: plan.description,
        billingCycle: plan.billingCycle,
        isPopular: plan.isPopular,
        features: plan.features?.map((feature) => ({
          text: feature.text,
          included: feature.included,
        })),
      })),
    },
  }));
}

/**
 * Adds the newly chosen image files. The field names carry the position of
 * the service (and of the card) in the list being saved, which is how the
 * server matches each file to its place.
 */
export function appendServicesImages(formData: FormData, data: ServicesForm) {
  const add = (fieldName: string, value: ImageValue | undefined) => {
    const file = chosenFile(value);
    if (file) formData.append(fieldName, file);
  };

  data.services.forEach((svc, i) => {
    add(`img_${i}`, svc.img);
    add(`bgimg_${i}`, svc.bgimg);
    add(`whyChooseUsImg_${i}`, svc.WhyChooseUs?.img);
    add(`staticsImg_${i}`, svc.statics?.img);
    add(`whatDataImg_${i}`, svc.WhatData?.img);
    add(`whoDataImg_${i}`, svc.WhoData?.img);

    svc.WhatYouGet?.card?.forEach((c, j) =>
      add(`whatYouGetCardImg_${i}_${j}`, c.img),
    );
    svc.ServiceProcess?.stepCard?.forEach((s, j) =>
      add(`serviceProcessStepImg_${i}_${j}`, s.imgSrc),
    );
    svc.WhyChooseUs?.card?.forEach((c, j) =>
      add(`whyChooseUsCardImg_${i}_${j}`, c.img),
    );
    svc.statics?.card?.forEach((c, j) =>
      add(`staticsCardImg_${i}_${j}`, c.img),
    );
  });
}

/**
 * Slugs of saved services that are no longer in the form: services that were
 * removed, and the old address of a service whose page address was changed.
 * The server deletes exactly these when the form is saved.
 */
export function findRemovedSlugs(
  savedServices: ExistingService[],
  data: ServicesForm,
): string[] {
  const kept = new Set(data.services.map((svc) => svc.slug.trim()));
  const removed: string[] = [];
  for (const { slug } of savedServices) {
    if (slug && !kept.has(slug)) removed.push(slug);
  }
  return removed;
}

export function createEmptyService(): ServicesForm["services"][number] {
  return {
    slug: "",
    title: "",
    titleHighlight: "",
    subtitle: "",
    description: "",
    descriptiontwo: "",
    buttonText: "",
    img: undefined,
    bgimg: undefined,
    WhatYouGet: { heading: "", card: [] },
    ServiceProcess: {
      heading: "",
      highlightheading: "",
      stepCard: [],
    },
    GetStarted: {
      heading: "",
      descriptionone: "",
      descriptiontwo: "",
    },
    WhyChooseUs: {
      heading: "",
      img: undefined,
      card: [],
    },
    statics: {
      heading: "",
      description: "",
      img: undefined,
      card: [],
    },
    WhatData: {
      heading: "",
      descriptionone: "",
      descriptiontwo: "",
      img: undefined,
    },
    WhoData: {
      heading: "",
      descriptionone: "",
      descriptiontwo: "",
      img: undefined,
    },
    Pricing: {
      config: createEmptyPricingConfig(),
      plans: [],
    },
  };
}
