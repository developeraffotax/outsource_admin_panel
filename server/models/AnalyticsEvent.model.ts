import mongoose from "mongoose";

// Read-only mirror of the collection the website writes its page views and
// form submissions to (src/lib/models/AnalyticsEvent.js in the website repo).
export type IAnalyticsEventDocument = {
  type: "pageview" | "lead";
  form?: "quote" | "contact" | "meeting" | null;
  path?: string;
  visitorId: string;
  source?: string;
  medium?: string;
  referrerHost?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  createdAt: Date;
};

const AnalyticsEventSchema = new mongoose.Schema<IAnalyticsEventDocument>(
  {
    type: String,
    form: String,
    path: String,
    visitorId: String,
    source: String,
    medium: String,
    referrerHost: String,
    utmSource: String,
    utmMedium: String,
    utmCampaign: String,
    createdAt: Date,
  },
  { collection: "analytics_events", versionKey: false },
);

AnalyticsEventSchema.index({ createdAt: -1, type: 1 });

const AnalyticsEvent = mongoose.model<IAnalyticsEventDocument>(
  "AnalyticsEvent",
  AnalyticsEventSchema,
);

export default AnalyticsEvent;
