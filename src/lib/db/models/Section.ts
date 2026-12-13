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

// During Next.js dev hot-reload, mongoose.models.Section can still hold the
// old schema (without homeHidden/categoryId/categoryOrder/homeOrder), causing
// Mongoose strict mode to silently strip the new fields on write.
if (models.Section && !models.Section.schema.path("homeHidden")) {
  delete models.Section;
}

export default models.Section || model<ISection>("Section", SectionSchema);
