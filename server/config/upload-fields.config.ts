import type { Field } from "multer";

// All image field names the home form can upload.
// Array card images use indexed names (e.g. heroCardImg_0) so each card's
// image is unambiguously matched on the backend regardless of upload gaps.
export const homeImageFields: Field[] = [
  { name: "bgImage", maxCount: 1 },
  { name: "ukFlag", maxCount: 1 },
  // Hero card images (3 cards)
  { name: "heroCardImg_0", maxCount: 1 },
  { name: "heroCardImg_1", maxCount: 1 },
  { name: "heroCardImg_2", maxCount: 1 },
  // Why Outsource section images
  { name: "imgWhyOutsoutcing", maxCount: 1 },
  { name: "imgtwoWhyOutsoutcing", maxCount: 1 },
  { name: "whyOutSourceAccounting", maxCount: 1 },
  // Why Outsource card images (3 cards)
  { name: "whyCardImage_0", maxCount: 1 },
  { name: "whyCardImage_1", maxCount: 1 },
  { name: "whyCardImage_2", maxCount: 1 },
  // Service card images (6 cards)
  { name: "imgServiceCard_0", maxCount: 1 },
  { name: "imgServiceCard_1", maxCount: 1 },
  { name: "imgServiceCard_2", maxCount: 1 },
  { name: "imgServiceCard_3", maxCount: 1 },
  { name: "imgServiceCard_4", maxCount: 1 },
  { name: "imgServiceCard_5", maxCount: 1 },
  // How We Work step icons (3 steps)
  { name: "howWeWorkIcon_0", maxCount: 1 },
  { name: "howWeWorkIcon_1", maxCount: 1 },
  { name: "howWeWorkIcon_2", maxCount: 1 },
  // How We Work connector lines
  { name: "lineOne", maxCount: 1 },
  { name: "lineTwo", maxCount: 1 },
  // Testimonial card images (3 cards)
  { name: "testimonialBgImg_0", maxCount: 1 },
  { name: "testimonialBgImg_1", maxCount: 1 },
  { name: "testimonialBgImg_2", maxCount: 1 },
  { name: "testimonialPersonImg_0", maxCount: 1 },
  { name: "testimonialPersonImg_1", maxCount: 1 },
  { name: "testimonialPersonImg_2", maxCount: 1 },
  // Join Us
  { name: "joinUsBgImage", maxCount: 1 },
];

// How many cards one list on the About and Contact pages may have. Each card's
// image is uploaded under an indexed field name (imgValue_0, imgValue_1, …),
// and multer rejects any name that is not listed here.
const MAX_LIST_CARDS = 30;

const indexedFields = (prefix: string): Field[] =>
  Array.from({ length: MAX_LIST_CARDS }, (_, i) => ({
    name: `${prefix}_${i}`,
    maxCount: 1,
  }));

export const aboutUsImageFields: Field[] = [
  // Hero
  { name: "imgHero", maxCount: 1 },
  // Our Story
  { name: "imgOurStory", maxCount: 1 },
  // Mission Statement Cards
  ...indexedFields("imgStatment"),
  // Our Value Cards
  ...indexedFields("imgValue"),
];

export const contactUsImageFields: Field[] = [
  { name: "img", maxCount: 1 },
  // Get In Touch card images
  ...indexedFields("getInTouchImg"),
];

export const faqImageFields: Field[] = [
  // bookACall image
  { name: "bookACallImg", maxCount: 1 },
];
