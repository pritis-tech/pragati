import Application from "../models/Application.js";

export function requireRecruiterAuth(req, res, next) {
  if (!req.user || req.user.role !== "employer") {
    return res.status(401).json({ error: "Recruiter authentication required." });
  }
  return next();
}

export async function requireApplicationOwner(req, res, next) {
  try {
    const app = await Application.findById(req.params.id).populate("jobId", "title recruiterId");
    if (!app) return res.status(404).json({ error: "Application not found." });

    const ownerId = app.recruiterId?.toString() || app.jobId?.recruiterId?.toString();
    if (!ownerId || ownerId !== req.user.id.toString()) {
      return res.status(403).json({ error: "Forbidden: you do not own this job posting." });
    }

    req.application = app;
    return next();
  } catch (err) {
    return res.status(400).json({ error: "Invalid application identifier." });
  }
}
