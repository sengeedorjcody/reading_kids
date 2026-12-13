import { Schema, model, models } from "mongoose";

export interface IReel {
  _id: string;
  url: string;
  reelId: string;
  title?: string;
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
    order:    { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default models.Reel || model<IReel>("Reel", ReelSchema);
