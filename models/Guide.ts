import mongoose, { Schema, type Model, type InferSchemaType } from "mongoose";

const GuideSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, maxlength: 90 },
    summary: { type: String, required: true, maxlength: 400 },
    // Plain text. Paragraphs separated by blank lines. Rendered as text, never as HTML.
    content: { type: String, required: true, maxlength: 20000 },
    category: { type: String, required: true, index: true, maxlength: 60 },
    status: { type: String, enum: ["published", "draft"], default: "draft", index: true },
    readTimeMinutes: { type: Number, default: 5, min: 1, max: 60 },
  },
  { timestamps: true },
);

export type GuideDoc = InferSchemaType<typeof GuideSchema> & { _id: mongoose.Types.ObjectId };

export const Guide: Model<GuideDoc> = (mongoose.models.Guide as Model<GuideDoc>) || mongoose.model<GuideDoc>("Guide", GuideSchema);
export default Guide;
