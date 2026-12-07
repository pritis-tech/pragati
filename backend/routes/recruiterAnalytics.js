import express from "express";
import JobEvent from "../models/JobEvent.js";
import Application from "../models/Application.js";
import { requireRecruiterAuth } from "../middleware/authRecruiter.js";

const router = express.Router();

function resolveDateWindow(range = "30d", startDate, endDate) {
  const now = new Date();
  if (range === "all") return { currentStart: null, currentEnd: now, prevStart: null, prevEnd: null };
  if (range === "custom" && startDate && endDate) {
    const cs = new Date(startDate);
    const ce = new Date(endDate);
    const span = Math.max(1, ce.getTime() - cs.getTime());
    return { currentStart: cs, currentEnd: ce, prevStart: new Date(cs.getTime() - span), prevEnd: cs };
  }
  const days = range === "7d" ? 7 : range === "90d" ? 90 : 30;
  const currentStart = new Date(now.getTime() - days * 86400000);
  const prevStart = new Date(currentStart.getTime() - days * 86400000);
  return { currentStart, currentEnd: now, prevStart, prevEnd: currentStart };
}

function buildMatch(recruiterId, jobId, start, end) {
  const match = { recruiterId };
  if (jobId && jobId !== "All") match.jobId = jobId;
  if (start || end) {
    match.occurredAt = {};
    if (start) match.occurredAt.$gte = start;
    if (end) match.occurredAt.$lte = end;
  }
  return match;
}

// GET /api/recruiter/analytics/overview
router.get("/overview", requireRecruiterAuth, async (req, res) => {
  try {
    const { range = "30d", startDate, endDate, jobId = "All" } = req.query;
    const { currentStart, currentEnd, prevStart, prevEnd } = resolveDateWindow(range, startDate, endDate);

    const aggPeriod = async (start, end) => {
      const rows = await JobEvent.aggregate([
        { $match: buildMatch(req.user.id, jobId, start, end) },
        { $group: { _id: "$eventType", count: { $sum: 1 } } },
      ]);
      const map = Object.fromEntries(rows.map((r) => [r._id, r.count]));
      const views = map.job_viewed || 0;
      const uniqueViews = map.unique_job_viewed || 0;
      const applications = map.application_submitted || 0;
      const shares = map.job_shared || 0;
      const conversionRate = uniqueViews > 0 ? Number(((applications / uniqueViews) * 100).toFixed(1)) : 0;
      return { views, uniqueViews, applications, shares, conversionRate };
    };

    const [current, previous, shortlisted] = await Promise.all([
      aggPeriod(currentStart, currentEnd),
      prevStart ? aggPeriod(prevStart, prevEnd) : Promise.resolve(null),
      Application.countDocuments({
        recruiterId: req.user.id,
        isDemo: false,
        status: "Shortlisted",
        ...(jobId && jobId !== "All" ? { jobId } : {}),
      }),
    ]);

    return res.json({ current: { ...current, shortlisted }, previous });
  } catch {
    return res.status(500).json({ error: "Failed to load analytics overview." });
  }
});

// GET /api/recruiter/analytics/trends
router.get("/trends", requireRecruiterAuth, async (req, res) => {
  try {
    const { range = "30d", startDate, endDate, jobId = "All" } = req.query;
    const { currentStart, currentEnd } = resolveDateWindow(range, startDate, endDate);
    const rows = await JobEvent.aggregate([
      { $match: buildMatch(req.user.id, jobId, currentStart, currentEnd) },
      {
        $group: {
          _id: {
            day: { $dateToString: { format: "%Y-%m-%d", date: "$occurredAt" } },
            eventType: "$eventType",
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.day": 1 } },
    ]);
    return res.json({ trends: rows });
  } catch {
    return res.status(500).json({ error: "Failed to load analytics trends." });
  }
});

// GET /api/recruiter/analytics/jobs
router.get("/jobs", requireRecruiterAuth, async (req, res) => {
  try {
    const { range = "30d", startDate, endDate } = req.query;
    const { currentStart, currentEnd } = resolveDateWindow(range, startDate, endDate);
    const rows = await JobEvent.aggregate([
      { $match: buildMatch(req.user.id, "All", currentStart, currentEnd) },
      { $group: { _id: { jobId: "$jobId", eventType: "$eventType" }, count: { $sum: 1 } } },
    ]);
    return res.json({ jobs: rows });
  } catch {
    return res.status(500).json({ error: "Failed to load job analytics." });
  }
});

// GET /api/recruiter/analytics/application-status
router.get("/application-status", requireRecruiterAuth, async (req, res) => {
  try {
    const { jobId = "All" } = req.query;
    const match = { recruiterId: req.user.id, isDemo: false };
    if (jobId && jobId !== "All") match.jobId = jobId;
    const rows = await Application.aggregate([
      { $match: match },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    return res.json({ statuses: rows });
  } catch {
    return res.status(500).json({ error: "Failed to load application status distribution." });
  }
});

export default router;
