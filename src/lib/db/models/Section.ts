import { Schema, model, models } from "mongoose";

export interface ISection {
  _id: string;
  href: string;
  isHidden: boolean;
  homeHidden?: boolean;
  categoryId?: string;
  categoryOrder?: number;
  homeOrder?: number;
  createdAt: string;
  updatedAt: string;
}

const SectionSchema = new Schema<ISection>(
  {
    href:          { type: String, required: true, unique: true },
    isHidden:      { type: Boolean, default: false },
    homeHidden:    { type: Boolean },
    categoryId:    { type: String },
    categoryOrder: { type: Number },
    homeOrder:     { type: Number },
  },
  { timestamps: true }
);

export default models.Section || model<ISection>("Section", SectionSchema);
