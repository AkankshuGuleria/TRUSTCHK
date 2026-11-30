import mongoose, { Schema } from "mongoose";
const CommentSchema = new Schema({
  report: { type: Schema.Types.ObjectId, required: true, index: true },
  user: { type: Schema.Types.ObjectId, required: true, select: false },
  body: { type: String, required: true, maxlength: 2000 },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
}, { timestamps: true });
const VoteSchema = new Schema({
  report: { type: Schema.Types.ObjectId, required: true },
  user: { type: Schema.Types.ObjectId, required: true, select: false },
  value: { type: Number, enum: [-1, 0, 1], required: true },
}, { timestamps: true });
VoteSchema.index({ report: 1, user: 1 }, { unique: true });
export const CommunityComment = mongoose.models.CommunityComment || mongoose.model("CommunityComment", CommentSchema);
export const CommunityVote = mongoose.models.CommunityVote || mongoose.model("CommunityVote", VoteSchema);
