import mongoose, { Schema, type Model, type InferSchemaType } from "mongoose";

export const RISK_LEVELS = ["low", "moderate", "high", "critical", "insufficient"] as const;

const SignalSchema = new Schema(
  { id: String, label: String, detail: String, weight: Number, kind: { type: String, enum: ["positive", "negative"] } },
  { _id: false },
);

const VerificationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", index: true },
    category: { type: String, required: true, maxlength: 40, index: true },
    entity: { type: String, required: true, maxlength: 200 },
    riskLevel: { type: String, enum: RISK_LEVELS, required: true, index: true },
    riskScore: { type: Number, min: 0, max: 100, required: true },
    confidence: { type: Number, min: 0, max: 100, required: true },
    summary: { type: String, maxlength: 1000 },
    signals: [SignalSchema],
    checks: [{ _id: false, label: String, status: String, detail: String }],
    sources: [{ _id: false, name: String, status: String, detail: String }],
    actions: [{ type: String, maxlength: 300 }],
    relatedReports: { type: Number, default: 0 },
    research: { type: Schema.Types.Mixed },
  },
  { timestamps: true },
);

VerificationSchema.index({ createdAt: -1 });

export type VerificationDoc = InferSchemaType<typeof VerificationSchema> & { _id: mongoose.Types.ObjectId };

export const Verification: Model<VerificationDoc> =
  (mongoose.models.Verification as Model<VerificationDoc>) ||
  mongoose.model<VerificationDoc>("Verification", VerificationSchema);
export default Verification;
