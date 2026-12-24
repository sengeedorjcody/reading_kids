import { Schema, model, models } from "mongoose";

export interface IReel {
  _id: string;
  url: string;
  reelId: string;
  title?: string;
  channel?: string;
  category?: string;
  caption?: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const ReelSchema = new Schema<IReel>(
  {
    url:      { type: String, required: true },
    reelId:   { type: String, required: true, index: true },
    title:    { type: String, default: "" },
    channel:  { type: String, default: "", index: true },
    category: { type: String, default: "other", index: true },
    caption:  { type: String, default: "" },
    order:    { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Refresh model during Next.js dev hot-reload if new schema fields were added
if (models.Reel && !models.Reel.schema.path("channel")) {
  delete models.Reel;
}

export default models.Reel || model<IReel>("Reel", ReelSchema);
