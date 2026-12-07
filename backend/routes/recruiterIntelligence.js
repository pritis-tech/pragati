import express from "express";
import Application from "../models/Application.js";
import { requireRecruiterAuth, requireApplicationOwner } from "../middleware/authRecruiter.js";

const router = express.Router();

function computeExplainableMatch(app, job, weights = { skills: 70, experience: 30 }) {
  const jobSkills = job?.skills || [];
  const candSkills = (app.skills || []).map((s) => s.toLowerCase());
  const matched = jobSkills.filter((s) => candSkills.includes(s.toLowerCase()));
  const missing = jobSkills.filter((s) => !candSkills.includes(s.toLowerCase()));
  const skillPct = jobSkills.length ? Math.round((matched.length / jobSkills.length) * 100) : 0;
  const minExp = job?.minExp || 0;
  const expPct = minExp > 0 ? Math.min(100, Math.round(((app.experienceYears || 0) / minExp) * 100)) : 100;
  const totalW = weights.skills + weights.experience || 1;
  const overall = Math.round((skillPct * weights.skills + expPct * weights.experience) / totalW);
  return { matched, missing, skillPct, expPct, overall };
}

// GET /api/recruiter/intelligence/job/:jobId
router.get("/job/:jobId", requireRecruiterAuth, async (req, res) => {
  try {
    const apps = await Application.find({
      recruiterId: req.user.id,
      jobId: req.params.jobId,
      isDemo: false,
    })
      .populate("jobId", "title skills minExp")
      .lean();

    const evaluated = apps.map((app) => ({
      applicationId: app._id,
      applicantName: app.applicantName,
      status: app.status,
      resume: app.resume ? { filename: app.resume.originalFilename, format: app.resume.format } : null,
      match: computeExplainableMatch(app, app.jobId),
    }));

    return res.json({ aiConnected: false, items: evaluated });
  } catch {
    return res.status(500).json({ error: "Failed to load job intelligence." });
  }
});

// GET /api/recruiter/intelligence/candidate/:id
router.get("/candidate/:id", requireRecruiterAuth, requireApplicationOwner, (req, res) => {
  const app = req.application;
  const match = computeExplainableMatch(app, app.jobId);
  return res.json({
    aiConnected: false,
    applicant: app,
    match,
  });
});

// POST /api/recruiter/intelligence/compare
router.post("/compare", requireRecruiterAuth, async (req, res) => {
  try {
    const { applicationIds = [] } = req.body;
    if (!Array.isArray(applicationIds) || applicationIds.length < 2 || applicationIds.length > 3) {
      return res.status(400).json({ error: "Provide 2 or 3 application IDs to compare." });
    }
    const apps = await Application.find({
      _id: { $in: applicationIds },
      recruiterId: req.user.id,
    })
      .populate("jobId", "title skills minExp")
      .lean();

    if (apps.length !== applicationIds.length) {
      return res.status(403).json({ error: "Unauthorized access to one or more applications." });
    }

    return res.json({
      compared: apps.map((a) => ({
        id: a._id,
        name: a.applicantName,
        status: a.status,
        education: a.education,
        experienceYears: a.experienceYears,
        match: computeExplainableMatch(a, a.jobId),
      })),
    });
  } catch {
    return res.status(500).json({ error: "Failed to compare candidates." });
  }
});

export default router;
