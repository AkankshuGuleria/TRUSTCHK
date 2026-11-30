import mongoose, { Schema, type Model, type InferSchemaType } from "mongoose";

export const COMPANY_STATUS = ["verified", "unverified", "disputed", "flagged"] as const;

const CompanySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 90 },
    description: { type: String, maxlength: 2000 },
    industry: { type: String, maxlength: 80 },
    website: { type: String, maxlength: 300 },
    officialDomain: { type: String, maxlength: 200, index: true },
    foundingYear: { type: Number, min: 1800, max: 2100 },
    headquarters: { type: String, maxlength: 160 },
    locations: [{ type: String, maxlength: 120 }],
    productsServices: [{ type: String, maxlength: 120 }],
    registrationNumber: { type: String, maxlength: 60 },
    registrationCountry: { type: String, maxlength: 60 },
    status: { type: String, enum: COMPANY_STATUS, default: "unverified", index: true },
    employeeRating: { type: Number, min: 0, max: 5 },
    employeeReviewCount: { type: Number, default: 0 },
    customerRating: { type: Number, min: 0, max: 5 },
    customerReviewCount: { type: Number, default: 0 },
    sources: [{ name: { type: String, required: true }, url: String, retrievedAt: { type: Date, default: Date.now } }],
  },
  { timestamps: true },
);

CompanySchema.index({ name: "text", description: "text", industry: "text" });
CompanySchema.index({ industry: 1, status: 1 });

export type CompanyDoc = InferSchemaType<typeof CompanySchema> & { _id: mongoose.Types.ObjectId };

export const Company: Model<CompanyDoc> =
  (mongoose.models.Company as Model<CompanyDoc>) || mongoose.model<CompanyDoc>("Company", CompanySchema);
export default Company;
