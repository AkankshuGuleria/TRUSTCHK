import mongoose, { Schema, type Model, type InferSchemaType } from "mongoose";

export const REPORT_STATUS = ["pending", "approved", "rejected"] as const;
export type ReportStatus = (typeof REPORT_STATUS)[number];

const ScamReportSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, maxlength: 5000 },
    scamType: { type: String, required: true, index: true, maxlength: 40 },
    organisation: { type: String, trim: true, maxlength: 160, index: true },
    domain: { type: String, trim: true, lowercase: true, maxlength: 200, index: true },
    evidenceUrl: { type: String, maxlength: 2000 },
    contact: { type: String, maxlength: 200 },
    paymentDemand: { type: String, maxlength: 200 },
    incidentDate: { type: Date },
    // Reporter identity is private and never returned by public endpoints.
    reporterEmail: { type: String, maxlength: 254, select: false },
    reporterUser: { type: Schema.Types.ObjectId, ref: "User", index: true },
    anonymous: { type: Boolean, default: true },
    status: { type: String, enum: REPORT_STATUS, default: "pending", index: true },
    moderatorNote: { type: String, maxlength: 1000 },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },
  },
  { timestamps: true },
);

ScamReportSchema.index({ title: "text", description: "text", organisation: "text" });
ScamReportSchema.index({ status: 1, createdAt: -1 });

export type ScamReportDoc = InferSchemaType<typeof ScamReportSchema> & { _id: mongoose.Types.ObjectId };

export const ScamReport: Model<ScamReportDoc> =
  (mongoose.models.ScamReport as Model<ScamReportDoc>) || mongoose.model<ScamReportDoc>("ScamReport", ScamReportSchema);
export default ScamReport;
