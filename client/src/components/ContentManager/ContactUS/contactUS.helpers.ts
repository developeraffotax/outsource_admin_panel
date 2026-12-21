import type { FormValues } from "./Conact-Form.types";
import type { SavedImages } from "./sections/ConatctUsProps";

type ContactUsContent = {
  heading?: string;
  description?: string;
  img?: string;
  getInTouch?: {
    img?: string;
    title?: string;
    description?: string;
    detail?: string;
    href?: string;
  }[];
};

export function mapContactSavedImages(
  content: ContactUsContent | null | undefined,
): SavedImages {
  if (!content) return {};

  // Only the hero image lives here. Each card keeps its own saved icon in the
  // form (`savedImg`), so it stays with the card when another is removed.
  return { img: content.img };
}

export function mapContactFormDefaults(
  content: ContactUsContent,
): Partial<FormValues> {
  return {
    heading: content.heading ?? "",
    description: content.description ?? "",
    getInTouch: (content.getInTouch ?? []).map((card) => ({
      img: undefined,
      savedImg: card.img ?? "",
      title: card.title ?? "",
      description: card.description ?? "",
      detail: card.detail ?? "",
      href: card.href ?? "",
    })),
  };
}

export function buildContactFormData(
  data: FormValues,
  savedImages: SavedImages,
): FormData {
  const formData = new FormData();

  formData.append("heading", data.heading);
  formData.append("description", data.description);

  if (data.img && data.img.length > 0) {
    formData.append("img", data.img[0]);
  } else if (savedImages.img) {
    formData.append("img", savedImages.img);
  }

  if (data.getInTouch?.length) {
    const cardsData = data.getInTouch.map((card) => ({
      img: card.savedImg || undefined,
      title: card.title,
      description: card.description,
      detail: card.detail,
      href: card.href,
    }));

    formData.append("getInTouch", JSON.stringify(cardsData));
    data.getInTouch.forEach((card, i) => {
      if (card.img && card.img.length > 0) {
        formData.append(`getInTouchImg_${i}`, card.img[0]);
      }
    });
  }

  return formData;
}
