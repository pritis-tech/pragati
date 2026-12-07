import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Search, TrendingDown, TrendingUp } from "lucide-react";
import { FUNNEL, useRecruiter } from "../../context/RecruiterContext";
import { APPLICATION_STATUSES } from "../../data/recruiterSampleData";
import { buildDemoAnalytics } from "../../data/analyticsDemoData";
import { Card, PageHeader, inputClass } from "../../components/recruiter/ui";

const STATUS_COLORS = ["#105666", "#D3968C", "#839958", "#2d6a4f", "#0A3323", "#e5383b"];
const BAR_COLORS = ["#0A3323", "#105666", "#839958", "#D3968C"];

function pctDelta(curr, prev) {
  if (prev == null || prev === 0) return null;
  return Number((((curr - prev) / prev) * 100).toFixed(1));
}

function MetricCard({ label, value, suffix = "", prevValue }) {
  const delta = pctDelta(value, prevValue);
  return (
    <Card>
      <p className="text-xs font-semibold uppercase tracking-wide text-[#0A3323]/65">{label}</p>
      <p className="mt-1 text-2xl font-bold text-[#0A3323]">
        {value}
        {suffix}
      </p>
      {delta !== null ? (
        <p className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold ${delta >= 0 ? "text-[#1f9d55]" : "text-[#e5383b]"}`}>
          {delta >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          {delta >= 0 ? `+${delta}%` : `${delta}%`} vs previous period
        </p>
      ) : (
        <p className="mt-1 text-xs text-[#0A3323]/55">No prior-period comparison</p>
      )}
    </Card>
  );
}

export default function Analytics() {
  const { jobs, candidates } = useRecruiter();
  const navigate = useNavigate();

  const [range, setRange] = useState("30d");
  const [customStart, setCustomStart] = useState("2026-11-01");
  const [customEnd, setCustomEnd] = useState("2026-12-07");
  const [jobFilter, setJobFilter] = useState("All");
  const [tableSearch, setTableSearch] = useState("");
  const [sortBy, setSortBy] = useState("applications");
  const [sortDir, setSortDir] = useState("desc");
  const [loading, setLoading] = useState(false);
  const [activeSlice, setActiveSlice] = useState(null);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 180);
    return () => clearTimeout(t);
  }, [range, jobFilter, customStart, customEnd]);

  const analytics = useMemo(
    () => buildDemoAnalytics({ jobs, candidates, range, jobId: jobFilter }),
    [jobs, candidates, range, jobFilter]
  );

  const statusData = useMemo(() => {
    const scoped = jobFilter === "All" ? candidates : candidates.filter((c) => c.jobId === Number(jobFilter));
    return APPLICATION_STATUSES.map((st) => ({
      name: st,
      value: scoped.filter((c) => c.stage === st).length,
    })).filter((d) => d.value > 0);
  }, [candidates, jobFilter]);

  const tableRows = useMemo(() => {
    return analytics.jobRows
      .filter((r) => !tableSearch.trim() || r.title.toLowerCase().includes(tableSearch.trim().toLowerCase()))
      .sort((a, b) => (sortDir === "asc" ? a[sortBy] - b[sortBy] : b[sortBy] - a[sortBy]));
  }, [analytics.jobRows, tableSearch, sortBy, sortDir]);

  const insights = useMemo(() => {
    const rows = analytics.jobRows;
    if (!rows.length) return [];
    const out = [];
    const topApps = [...rows].sort((a, b) => b.applications - a.applications)[0];
    if (topApps && topApps.applications > 0) {
      out.push(`${topApps.title} received the most applications (${topApps.applications}).`);
    }
    const topConv = [...rows].filter((r) => r.uniqueViews > 0).sort((a, b) => b.conversionRate - a.conversionRate)[0];
    if (topConv) {
      out.push(`${topConv.title} has the highest conversion rate at ${topConv.conversionRate}%.`);
    }
    const lowConv = rows.find((r) => r.views >= 300 && r.conversionRate < 10);
    if (lowConv) {
      out.push(`${lowConv.title} receives strong views (${lowConv.views}) with a lower conversion rate (${lowConv.conversionRate}%).`);
    }
    const reached = FUNNEL.map((_, i) => candidates.filter((c) => FUNNEL.indexOf(c.stage) >= i).length);
    let worst = null;
    for (let i = 0; i < FUNNEL.length - 1; i++) {
      const drop = reached[i] ? Math.round(((reached[i] - reached[i + 1]) / reached[i]) * 100) : 0;
      if (!worst || drop > worst.drop) worst = { from: FUNNEL[i], to: FUNNEL[i + 1], drop };
    }
    if (worst && worst.drop > 0) {
      out.push(`Highest pipeline drop-off is from ${worst.from} to ${worst.to} (${worst.drop}%).`);
    }
    return out;
  }, [analytics.jobRows, candidates]);

  const toggleSort = (col) => {
    if (sortBy === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortBy(col); setSortDir("desc"); }
  };

  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle="Track job performance, candidate engagement, and recruitment progress."
      />

      <Card className="mb-5">
        <div className="flex flex-wrap items-center gap-3">
          <select className={`${inputClass} max-w-[180px]`} value={range} onChange={(e) => setRange(e.target.value)}>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="all">All Time</option>
            <option value="custom">Custom Range</option>
          </select>

          {range === "custom" && (
            <div className="flex flex-wrap items-center gap-2">
              <input type="date" className={`${inputClass} w-auto`} value={customStart} onChange={(e) => setCustomStart(e.target.value)} />
              <span className="text-xs font-semibold">to</span>
              <input type="date" className={`${inputClass} w-auto`} value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} />
            </div>
          )}

          <select className={`${inputClass} max-w-[240px]`} value={jobFilter} onChange={(e) => setJobFilter(e.target.value)}>
            <option value="All">All job postings</option>
            {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white/80 ring-1 ring-[#0A3323]/10" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <Card className="py-10 text-center text-sm text-[#0A3323]/70">
          No jobs posted yet. Post a job to start tracking views, applications, and conversion metrics.
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            <MetricCard label="Total Job Views" value={analytics.current.totalViews} prevValue={analytics.previous?.totalViews} />
            <MetricCard label="Unique Job Views" value={analytics.current.uniqueViews} prevValue={analytics.previous?.uniqueViews} />
            <MetricCard label="Total Applications" value={analytics.current.totalApps} prevValue={analytics.previous?.totalApps} />
            <MetricCard label="Total Job Shares" value={analytics.current.totalShares} prevValue={analytics.previous?.totalShares} />
            <MetricCard label="Shortlisted Candidates" value={analytics.current.shortlistedCount} prevValue={analytics.previous?.shortlistedCount} />
            <MetricCard label="Application Conversion Rate" value={analytics.current.conversionRate} suffix="%" prevValue={analytics.previous?.conversionRate} />
          </div>

          <Card className="mt-6">
            <h2 className="mb-3 text-lg font-bold">Job engagement over time</h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#0A332320" />
                  <XAxis dataKey="label" tick={{ fill: "#0A3323", fontSize: 12 }} />
                  <YAxis tick={{ fill: "#0A3323", fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="views" name="Job Views" stroke="#105666" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="applications" name="Applications" stroke="#839958" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Card>
              <h2 className="mb-3 text-lg font-bold">Applications by job</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.jobRows} margin={{ bottom: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#0A332320" />
                    <XAxis dataKey="title" interval={0} minTickGap={0} height={46} tick={{ fill: "#0A3323", fontSize: 10 }} />
                    <YAxis tick={{ fill: "#0A3323", fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="applications" name="Applications" radius={[6, 6, 0, 0]}>
                      {analytics.jobRows.map((entry, idx) => (
                        <Cell key={entry.id} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold">Application status distribution</h2>
                {activeSlice && (
                  <span className="rounded-full bg-[#F7F4D5] px-2.5 py-0.5 text-xs font-semibold text-[#0A3323] ring-1 ring-[#0A3323]/15">
                    {activeSlice.name}: {activeSlice.value}
                  </span>
                )}
              </div>
              {statusData.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#0A3323]/65">No applications for this selection yet.</p>
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={50}
                        outerRadius={86}
                        paddingAngle={3}
                        label={({ value }) => value}
                        onMouseEnter={(_, idx) => setActiveSlice(statusData[idx])}
                        onClick={(_, idx) => setActiveSlice(statusData[idx])}
                      >
                        {statusData.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={STATUS_COLORS[idx % STATUS_COLORS.length]}
                            stroke={activeSlice?.name === entry.name ? "#0A3323" : "#ffffff"}
                            strokeWidth={activeSlice?.name === entry.name ? 2.5 : 1}
                            style={{ cursor: "pointer" }}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val, name) => [`${val} candidates`, name]} />
                      <Legend formatter={(value, entry) => `${value} (${entry.payload.value})`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </div>

          <Card className="mt-6 overflow-x-auto">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Job performance</h2>
              <div className="relative w-full max-w-xs">
                <Search size={15} className="pointer-events-none absolute left-3 top-3.5 text-[#0A3323]/50" />
                <input
                  className={`${inputClass} pl-9 py-2 text-sm`}
                  placeholder="Search job title..."
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                />
              </div>
            </div>

            {tableRows.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#0A3323]/70">No matching jobs found.</p>
            ) : (
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#0A3323]/15 text-xs uppercase text-[#0A3323]/70">
                    <th className="py-2 pr-4">Job Title</th>
                    <th className="cursor-pointer py-2 pr-4" onClick={() => toggleSort("views")}>Views</th>
                    <th className="cursor-pointer py-2 pr-4" onClick={() => toggleSort("applications")}>Applications</th>
                    <th className="cursor-pointer py-2 pr-4" onClick={() => toggleSort("shares")}>Shares</th>
                    <th className="cursor-pointer py-2 pr-4" onClick={() => toggleSort("shortlisted")}>Shortlisted</th>
                    <th className="cursor-pointer py-2" onClick={() => toggleSort("conversionRate")}>Conversion Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((r) => (
                    <tr key={r.id} className="border-b border-[#0A3323]/10 hover:bg-[#F7F4D5]/40">
                      <td className="py-2.5 pr-4 font-semibold">
                        <button type="button" onClick={() => navigate("/recruiter/dashboard/jobs")} className="text-left text-[#105666] hover:underline cursor-pointer">
                          {r.title}
                        </button>
                      </td>
                      <td className="py-2.5 pr-4">{r.views}</td>
                      <td className="py-2.5 pr-4">{r.applications}</td>
                      <td className="py-2.5 pr-4">{r.shares}</td>
                      <td className="py-2.5 pr-4">{r.shortlisted}</td>
                      <td className="py-2.5 font-semibold">{r.conversionRate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>

          <Card className="mt-6">
            <h2 className="mb-2 text-lg font-bold">Recruitment Insights</h2>
            {insights.length === 0 ? (
              <p className="text-sm text-[#0A3323]/70">Not enough data yet to generate observations.</p>
            ) : (
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-[#0A3323]/85">
                {insights.map((line, i) => <li key={i}>{line}</li>)}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
