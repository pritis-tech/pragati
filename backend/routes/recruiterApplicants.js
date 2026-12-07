import express from "express";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import Application, { APPLICATION_STATUSES } from "../models/Application.js";
import { requireRecruiterAuth, requireApplicationOwner } from "../middleware/authRecruiter.js";

const router = express.Router();

// Private storage outside any public static folder
const PRIVATE_RESUME_DIR = path.resolve(process.cwd(), "private_storage", "resumes");
fs.mkdirSync(PRIVATE_RESUME_DIR, { recursive: true });

const ALLOWED_MIME = new Map([
  ["application/pdf", "PDF"],
  ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "DOCX"],
]);

export const resumeUpload = multer({
  dest: PRIVATE_RESUME_DIR,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new Error("Only PDF and DOCX resumes are allowed."));
    }
    return cb(null, true);
  },
});

// GET /api/recruiter/applicants
router.get("/", requireRecruiterAuth, async (req, res) => {
  try {
    const {
      search = "",
      jobId = "",
      status = "",
      experience = "",
      sort = "desc",
      page = "1",
      limit = "10",
      includeDemo = "false",
    } = req.query;

    const filter = { recruiterId: req.user.id };
    if (process.env.NODE_ENV === "production" || includeDemo !== "true") {
      filter.isDemo = false;
    }
    if (jobId) filter.jobId = jobId;
    if (status && APPLICATION_STATUSES.includes(status)) filter.status = status;
    if (search.trim()) {
      filter.applicantName = { $regex: search.trim(), $options: "i" };
    }
    if (experience === "Fresher") filter.experienceYears = 0;
    else if (experience === "1-2") filter.experienceYears = { $gte: 1, $lte: 2 };
    else if (experience === "3+") filter.experienceYears = { $gte: 3 };

    const pageNum = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 10));

    const [items, total, summaryAgg] = await Promise.all([
      Application.find(filter)
        .populate("jobId", "title")
        .sort({ appliedAt: sort === "asc" ? 1 : -1 })
        .skip((pageNum - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      Application.countDocuments(filter),
      Application.aggregate([
        { $match: { recruiterId: req.user._id || req.user.id, ...(filter.isDemo === false ? { isDemo: false } : {}) } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);

    return res.json({ items, total, page: pageNum, pageSize, summary: summaryAgg });
  } catch (err) {
    return res.status(500).json({ error: "Failed to load applicants." });
  }
});

// GET /api/recruiter/applicants/:id
router.get("/:id", requireRecruiterAuth, requireApplicationOwner, (req, res) => {
  return res.json({ applicant: req.application });
});

// GET /api/recruiter/applicants/:id/resume
router.get("/:id/resume", requireRecruiterAuth, requireApplicationOwner, (req, res) => {
  const resume = req.application.resume;
  if (!resume || !resume.storageKey) {
    return res.status(404).json({ error: "No resume uploaded for this applicant." });
  }

  const safePath = path.resolve(PRIVATE_RESUME_DIR, path.basename(resume.storageKey));
  if (!safePath.startsWith(PRIVATE_RESUME_DIR) || !fs.existsSync(safePath)) {
    return res.status(404).json({ error: "Resume file not found in private storage." });
  }

  const disposition = req.query.download === "1" ? "attachment" : "inline";
  res.setHeader("Content-Type", resume.mimeType || "application/pdf");
  res.setHeader("Content-Disposition", `${disposition}; filename="${resume.originalFilename}"`);
  res.setHeader("Cache-Control", "private, no-store");
  return fs.createReadStream(safePath).pipe(res);
});

// PATCH /api/recruiter/applicants/:id/status
router.patch("/:id/status", requireRecruiterAuth, requireApplicationOwner, async (req, res) => {
  const { status } = req.body;
  if (!APPLICATION_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Invalid application status." });
  }

  req.application.status = status;
  req.application.statusHistory.push({
    status,
    changedAt: new Date(),
    changedBy: req.user.id,
  });
  await req.application.save();

  return res.json({
    id: req.application._id,
    status: req.application.status,
    statusHistory: req.application.statusHistory,
  });
});

export default router;
