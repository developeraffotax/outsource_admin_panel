import type { IContactUs } from "../../models/ContactUs.model.js";
import { parseJsonField, pickImageUrl } from "./shared.js";

export function buildContactUsContentData(
  reqBody: any,
  fileUrl: (fieldName: string) => string | undefined,
  oldDoc: IContactUs | null,
) {
  const getInTouchRaw = parseJsonField<{
    img?: string;
    title?: string;
    description?: string;
    detail?: string;
    href?: string;
  }>(reqBody.getInTouch);

  // Card images: a newly uploaded file wins, otherwise the card keeps the URL
  // the form sent with it. They are deliberately not matched to the saved
  // document by position, so removing a card cannot move images onto its
  // neighbours.
  const getInTouch = getInTouchRaw.map((item, i) => {
    const img = pickImageUrl(fileUrl(`getInTouchImg_${i}`), item.img);

    return {
      ...item,
      ...(img && { img }),
    };
  });

  const heroImg = pickImageUrl(fileUrl("img"), oldDoc?.img, reqBody.img);

  return {
    heading: reqBody.heading,
    description: reqBody.description,
    ...(heroImg && { img: heroImg }),
    getInTouch,
  };
}
