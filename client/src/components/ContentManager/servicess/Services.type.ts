export type PricingFeature = {
  text: string;
  included: boolean;
};

export type PricingPlan = {
  id: string;
  name: string;
  checkoutName: string;
  price?: number;
  currency: string;
  description: string;
  billingCycle: string;
  isPopular: boolean;
  features: PricingFeature[];
};

export type PricingConfig = {
  eyebrow: string;
  title: string;
  description: string;
};

export type PricingSection = {
  config: PricingConfig;
  plans: PricingPlan[];
};

/**
 * An image field. It holds the saved image's URL until a new file is chosen,
 * and the chosen file after that. So every card carries its own image: nothing
 * is looked up by list position, which changes when a card is removed.
 */
export type ImageValue = FileList | string;

export type FormValues = {
  slug: string;
  title: string;
  titleHighlight: string;
  subtitle: string;
  description: string;
  descriptiontwo: string;
  buttonText: string;
  img?: ImageValue;
  bgimg?: ImageValue;
  WhatYouGet: {
    heading: string;
    card: {
      img?: ImageValue;
      title: string;
      description: string;
    }[];
  };
  ServiceProcess: {
    heading: string;
    highlightheading: string;
    stepCard: {
      imgSrc?: ImageValue;
      title: string;
      description: string;
    }[];
  };
  GetStarted: {
    heading: string;
    descriptionone: string;
    descriptiontwo: string;
  };
  WhyChooseUs: {
    heading: string;
    img?: ImageValue;
    card: {
      img?: ImageValue;
      title: string;
      description: string;
    }[];
  };

  statics: {
    heading: string;
    description: string;
    img?: ImageValue;
    card: {
      img?: ImageValue;
      title: string;
      description: string;
    }[];
  };
  WhatData: {
    heading: string;
    descriptionone: string;
    descriptiontwo: string;
    img?: ImageValue;
  };
  WhoData: {
    heading: string;
    descriptionone: string;
    descriptiontwo: string;
    img?: ImageValue;
  };
  Pricing: PricingSection;
}[];
