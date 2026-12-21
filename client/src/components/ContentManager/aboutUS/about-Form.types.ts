export type FormValues = {
  heading: string;
  subHeading: string;
  imgHero?: FileList;

  OurStory: {
    imgOurStory?: FileList;
    headingOurStory: string;
    descriptionOurStory: string;
    descriptiontwoOurStory: string;
    missionStatmentCards: {
      imgStatment?: FileList;
      /** URL of the image already saved for this card. Travels with the card, so removing another card cannot shift it. */
      savedImg?: string;
      headingStatment: string;
      descriptionStatement: string;
    }[];
  };

  OurValue: {
    imgValue?: FileList;
    /** URL of the image already saved for this card (see missionStatmentCards). */
    savedImg?: string;
    headingValue: string;
    descriptionValue: string;
  }[];
};
