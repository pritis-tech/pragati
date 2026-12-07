import express from "express";
import Application from "../models/Application.js";
import TalentPoolEntry from "../models/TalentPoolEntry.js";
import { requireRecruiterAuth } from "../middleware/authRecruiter.js";

const router = express.Router();

// GET /api/recruiter/shortlist
router.get("/shortlist", requireRecruiterAuth, async (req, res) => {
  try {
    const filter = {
      recruiterId: req.user.id,
      status: { $in: ["Shortlisted", "Interview Scheduled", "Selected / Hired"] },
    };
    if (process.env.NODE_ENV === "production" || req.query.includeDemo !== "true") {
      filter.isDemo = false;
    }
    const items = await Application.find(filter).populate("jobId", "title").sort({ appliedAt: -1 }).lean();
    return res.json({ items });
  } catch {
    return res.status(500).json({ error: "Failed to load shortlisted candidates." });
  }
});

// GET /api/recruiter/talent-pool
router.get("/talent-pool", requireRecruiterAuth, async (req, res) => {
  try {
    const filter = { recruiterId: req.user.id };
    if (process.env.NODE_ENV === "production" || req.query.includeDemo !== "true") {
      filter.isDemo = false;
    }
    const entries = await TalentPoolEntry.find(filter)
      .populate("candidateId", "name email location")
      .populate("applicationId", "jobId status resume appliedAt skills education experienceLabel")
      .sort({ addedAt: -1 })
      .lean();
    return res.json({ items: entries });
  } catch {
    return res.status(500).json({ error: "Failed to load talent pool." });
  }
});

// POST /api/recruiter/talent-pool/:candidateId
router.post("/talent-pool/:candidateId", requireRecruiterAuth, async (req, res) => {
  try {
    const { applicationId = null, source = "Applicants", tags = [], notes = [] } = req.body;
    const entry = await TalentPoolEntry.findOneAndUpdate(
      { recruiterId: req.user.id, candidateId: req.params.candidateId },
      {
        $setOnInsert: {
          recruiterId: req.user.id,
          candidateId: req.params.candidateId,
          applicationId,
          source,
          addedAt: new Date(),
        },
        $addToSet: { tags: { $each: tags }, notes: { $each: notes } },
      },
      { upsert: true, new: true }
    );
    return res.status(201).json({ entry });
  } catch {
    return res.status(500).json({ error: "Failed to save candidate to talent pool." });
  }
});

// PATCH /api/recruiter/talent-pool/:candidateId
router.patch("/talent-pool/:candidateId", requireRecruiterAuth, async (req, res) => {
  try {
    const { tags, notes } = req.body;
    const update = {};
    if (Array.isArray(tags)) update.tags = tags;
    if (Array.isArray(notes)) update.notes = notes;
    const entry = await TalentPoolEntry.findOneAndUpdate(
      { recruiterId: req.user.id, candidateId: req.params.candidateId },
      { $set: update },
      { new: true }
    );
    if (!entry) return res.status(404).json({ error: "Talent pool entry not found." });
    return res.json({ entry });
  } catch {
    return res.status(500).json({ error: "Failed to update talent pool entry." });
  }
});

// DELETE /api/recruiter/talent-pool/:candidateId (never deletes original application or resume)
router.delete("/talent-pool/:candidateId", requireRecruiterAuth, async (req, res) => {
  try {
    const removed = await TalentPoolEntry.findOneAndDelete({
      recruiterId: req.user.id,
      candidateId: req.params.candidateId,
    });
    if (!removed) return res.status(404).json({ error: "Talent pool entry not found." });
    return res.json({ removed: true });
  } catch {
    return res.status(500).json({ error: "Failed to remove candidate from talent pool." });
  }
});

export default router;
