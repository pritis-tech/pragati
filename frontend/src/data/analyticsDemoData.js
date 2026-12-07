// Clearly separated demo-data layer for Analytics when backend is not connected.

const RANGE_MULTIPLIER = {
  "7d": 0.25,
  "30d": 0.65,
  "90d": 0.9,
  all: 1,
  custom: 0.5,
};

export function buildDemoAnalytics({ jobs, candidates, range = "30d", jobId = "All" }) {
  const mult = RANGE_MULTIPLIER[range] ?? 0.65;
  const scopedJobs = jobId === "All" ? jobs : jobs.filter((j) => j.id === Number(jobId));
  const scopedCands = jobId === "All" ? candidates : candidates.filter((c) => c.jobId === Number(jobId));

  const jobRows = scopedJobs.map((j) => {
    const views = Math.round((j.views || 0) * mult);
    const uniqueViews = Math.round(views * 0.78);
    const applications = Math.round((j.applications || 0) * mult);
    const shares = Math.round((j.shares || 0) * mult);
    const shortlisted = scopedCands.filter((c) => c.jobId === j.id && c.stage === "Shortlisted").length;
    const conversionRate = uniqueViews > 0 ? Number(((applications / uniqueViews) * 100).toFixed(1)) : 0;
    return {
      id: j.id,
      title: j.title,
      views,
      uniqueViews,
      applications,
      shares,
      shortlisted,
      conversionRate,
    };
  });

  const totalViews = jobRows.reduce((s, r) => s + r.views, 0);
  const uniqueViews = jobRows.reduce((s, r) => s + r.uniqueViews, 0);
  const totalApps = jobRows.reduce((s, r) => s + r.applications, 0);
  const totalShares = jobRows.reduce((s, r) => s + r.shares, 0);
  const shortlistedCount = scopedCands.filter((c) => c.stage === "Shortlisted").length;
  const conversionRate = uniqueViews > 0 ? Number(((totalApps / uniqueViews) * 100).toFixed(1)) : 0;

  // Previous-period comparison only when a bounded window is active
  const hasPrev = range !== "all" && totalViews > 0;
  const previous = hasPrev
    ? {
        totalViews: Math.round(totalViews * 0.88),
        uniqueViews: Math.round(uniqueViews * 0.86),
        totalApps: Math.round(totalApps * 0.82),
        totalShares: Math.round(totalShares * 0.91),
        shortlistedCount: Math.max(0, shortlistedCount - 1),
        conversionRate: uniqueViews > 0 ? Number((conversionRate * 0.94).toFixed(1)) : 0,
      }
    : null;

  // Time-series engagement trend
  const pointCount = range === "7d" ? 7 : range === "90d" ? 10 : 8;
  const trends = Array.from({ length: pointCount }, (_, idx) => {
    const weight = 0.7 + ((idx % 4) * 0.15) + (idx / pointCount) * 0.25;
    const label = range === "7d" ? `Day ${idx + 1}` : `W${idx + 1}`;
    return {
      label,
      views: Math.round((totalViews / pointCount) * weight),
      applications: Math.round((totalApps / pointCount) * weight),
    };
  });

  return {
    isDemo: true,
    current: { totalViews, uniqueViews, totalApps, totalShares, shortlistedCount, conversionRate },
    previous,
    trends,
    jobRows,
  };
}
