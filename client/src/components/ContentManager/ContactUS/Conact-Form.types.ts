export type FormValues = {
  heading: string;
  description: string;
  img?: FileList;

  getInTouch: {
    img?: FileList;
    /** URL of the icon already saved for this card. Travels with the card, so removing another card cannot shift it. */
    savedImg?: string;
    title: string;
    description: string;
    detail: string;
    /** Where the card links to, e.g. "tel:+44…" or "https://wa.me/…". */
    href: string;
  }[];
};
