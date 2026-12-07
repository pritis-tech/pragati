import mongoose from "mongoose";

export const JOB_EVENT_TYPES = [
  "job_viewed",
  "unique_job_viewed",
  "application_submitted",
  "job_shared",
  "status_updated",
];

const jobEventSchema = new mongoose.Schema(
  {
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    eventType: { type: String, enum: JOB_EVENT_TYPES, required: true, index: true },
    viewerKey: { type: String, default: "" }, // Hashed userId or IP+UA for unique view deduplication
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    occurredAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false }
);

// Prevent duplicate unique views per job + viewerKey
jobEventSchema.index(
  { jobId: 1, eventType: 1, viewerKey: 1 },
  { unique: true, partialFilterExpression: { eventType: "unique_job_viewed", viewerKey: { $gt: "" } } }
);

export default mongoose.model("JobEvent", jobEventSchema);
