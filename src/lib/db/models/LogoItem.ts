import mongoose, { Schema, Document, Model } from "mongoose";

export interface IKanjiBreakdown {
  char: string;
  reading: string;
  meaning: string;
}

export interface ILogoKanjiHotspot {
  kanji: string;
  reading: string;
  romaji?: string;
  translation: string;
  explanation: string;
  breakdown?: IKanjiBreakdown[];
  // Percentage coordinates (0–100) relative to the image dimensions
  x: number;
  y: number;
  width: number;
  height: number;
}

export type LogoCategory = "product" | "shop" | "clinic" | "sign" | "other";

export interface ILogoItemDoc extends Document {
  slug: string;
  title: string;
  titleJapanese: string;
  category: LogoCategory;
  description?: string;
  imageUrl: string;
  s3Key?: string;
  imageWidth?: number;
  imageHeight?: number;
  hotspots: ILogoKanjiHotspot[];
  order: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const KanjiBreakdownSchema = new Schema<IKanjiBreakdown>(
  {
    char: { type: String, required: true, trim: true },
    reading: { type: String, required: true, trim: true },
    meaning: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const LogoKanjiHotspotSchema = new Schema<ILogoKanjiHotspot>(
  {
    kanji: { type: String, required: true, trim: true },
    reading: { type: String, required: true, trim: true },
    romaji: { type: String, trim: true },
    translation: { type: String, required: true, trim: true },
    explanation: { type: String, required: true, trim: true },
    breakdown: [KanjiBreakdownSchema],
    x: { type: Number, required: true, min: 0, max: 100 },
    y: { type: Number, required: true, min: 0, max: 100 },
    width: { type: Number, required: true, min: 0, max: 100 },
    height: { type: Number, required: true, min: 0, max: 100 },
  },
  { _id: false }
);

const LogoItemSchema = new Schema<ILogoItemDoc>(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    titleJapanese: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["product", "shop", "clinic", "sign", "other"],
      default: "other",
    },
    description: { type: String, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    s3Key: { type: String, trim: true },
    imageWidth: { type: Number },
    imageHeight: { type: Number },
    hotspots: [LogoKanjiHotspotSchema],
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const LogoItem: Model<ILogoItemDoc> =
  mongoose.models.LogoItem || mongoose.model<ILogoItemDoc>("LogoItem", LogoItemSchema);

export default LogoItem;
