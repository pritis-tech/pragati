import mongoose from "mongoose";

export const APPLICATION_STATUSES = [
  "New",
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Selected / Hired",
  "Rejected",
];

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: APPLICATION_STATUSES, required: true },
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { _id: false }
);

const resumeSchema = new mongoose.Schema(
  {
    storageKey: { type: String, required: true }, // Private disk/object key, never a public URL
    originalFilename: { type: String, required: true },
    format: { type: String, enum: ["PDF", "DOCX"], required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true, max: 5 * 1024 * 1024 },
    uploadedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ["Uploaded", "Failed"], default: "Uploaded" },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    applicantId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    applicantName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, default: "" },
    location: { type: String, default: "" },
    experienceLabel: { type: String, default: "Fresher" },
    experienceYears: { type: Number, default: 0 },
    education: { type: String, default: "" },
    skills: [{ type: String }],
    workExperience: [{ role: String, company: String, duration: String }],
    projects: [{ name: String, desc: String }],
    certifications: [{ type: String }],
    links: {
      portfolio: { type: String, default: "" },
      github: { type: String, default: "" },
      linkedin: { type: String, default: "" },
    },
    resume: { type: resumeSchema, default: null },
    status: { type: String, enum: APPLICATION_STATUSES, default: "New", index: true },
    statusHistory: { type: [statusHistorySchema], default: () => [{ status: "New" }] },
    isDemo: { type: Boolean, default: false, index: true },
    appliedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export default mongoose.model("Application", applicationSchema);
