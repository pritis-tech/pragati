import mongoose from "mongoose";

const talentPoolEntrySchema = new mongoose.Schema(
  {
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    candidateId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: "Application", default: null },
    addedAt: { type: Date, default: Date.now },
    notes: [{ type: String, trim: true }],
    tags: [{ type: String, trim: true }],
    source: { type: String, enum: ["Applicants", "Shortlist", "Other"], default: "Applicants" },
    isDemo: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

// Prevent duplicate talent pool entries for the same recruiter + candidate
talentPoolEntrySchema.index({ recruiterId: 1, candidateId: 1 }, { unique: true });

export default mongoose.model("TalentPoolEntry", talentPoolEntrySchema);
