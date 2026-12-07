import { useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Eye, MapPin, Share2, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useRecruiter } from "../../context/RecruiterContext";
import { Card, Chip, RunningBorder, SampleNote, Stat, primaryBtn, secondaryBtn } from "../../components/recruiter/ui";

const BASE = "/recruiter/dashboard";
const PRIYA_AVATAR =
  "https://media.istockphoto.com/id/1299077582/photo/positivity-puts-you-in-a-position-of-power.jpg?s=612x612&w=0&k=20&c=baDuyrwRTscUZzyAqV44hnCq7d6tXUqwf26lJTcAE0A=";

export default function Overview() {
  const { user } = useAuth();
  const { jobs, candidates, company } = useRecruiter();
  const [avatarError, setAvatarError] = useState(false);

  const firstName = user?.name?.trim() ? user.name.trim().split(" ")[0] : "Priya";
  const displayName = firstName === "Employer" || firstName === "Recruiter" ? "Priya" : firstName;
  const companyName = company.name || "Aegis Tech Solutions";
  const companyLocation = company.location || "Kolkata, India";
  const profileViewers = company.profileViews ?? 342;

  const openJobs = jobs.filter((j) => j.status === "Open").length;
  const shortlisted = candidates.filter((c) => c.stage === "Shortlisted").length;
  const interviews = candidates.filter((c) => c.stage === "Interview").length;
  const toReview = candidates.filter((c) => c.flags.length > 0);

  return (
    <div>
      {/* Topmost bar: Left col (Profile picture + Welcome, Priya + Company + Location) | Right col (Verification chip) */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          {!avatarError ? (
            <img
              src={PRIYA_AVATAR}
              alt={`${displayName} profile`}
              onError={() => setAvatarError(true)}
              className="h-16 w-16 shrink-0 rounded-full border-2 border-[#105666] object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#105666] bg-[#0A3323] text-xl font-bold text-[#F7F4D5]">
              {displayName[0]}
            </div>
          )}

          <div>
            <h1 className="text-3xl font-bold text-[#0A3323]">Welcome, {displayName}</h1>
            <p className="mt-0.5 text-base font-semibold text-[#105666]">{companyName}</p>
            <p className="mt-0.5 flex items-center gap-1 text-sm text-[#0A3323]/70">
              <MapPin size={14} className="shrink-0 text-[#105666]" />
              <span>{companyLocation}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center pt-1">
          {company.verified ? (
            <Chip tone="good">Company verified</Chip>
          ) : (
            <Chip tone="warn">Company not verified yet</Chip>
          )}
        </div>
      </div>

      <SampleNote />

      {/* Verification prompt layer */}
      {!company.verified && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#105666]/25 bg-white px-5 py-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#105666]/10 text-[#105666]">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0A3323]">Verify your company for best applicants</h2>
              <p className="text-sm text-[#0A3323]/70">
                {company.verificationRequested
                  ? "Verification request submitted. Once approved, your listings will carry the verified badge."
                  : "Verified employers earn a trust badge on every job post and attract higher-intent talent."}
              </p>
            </div>
          </div>
          <Link to={`${BASE}/company`} className={primaryBtn}>
            {company.verificationRequested ? "View status" : "Verify company"}
          </Link>
        </div>
      )}

      {/* Key metrics: Profile viewers, Jobs posted, Applicants, Shortlisted, In-Interview */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <Stat label="Profile viewers" value={profileViewers} hint="Last 30 days" />
        <Stat label="Jobs posted" value={jobs.length} hint={`${openJobs} open`} />
        <Stat label="Applicants" value={candidates.length} />
        <Stat label="Shortlisted" value={shortlisted} />
        <Stat label="In-Interview" value={interviews} />
      </div>

      {/* Same row, two columns: Jobs posted (with views, saves, shares) & Needs your review (running red border) */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-xl font-bold">Your jobs</h2>
          <div className="space-y-3">
            {jobs.slice(0, 3).map((j) => (
              <div key={j.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0A3323]/10 pb-3 last:border-0 last:pb-0">
                <div>
                  <p className="font-semibold text-[#0A3323]">{j.title}</p>
                  <p className="text-sm text-[#0A3323]/70">{j.location} · {j.type}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#0A3323]/80">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F4D5] px-2.5 py-1 ring-1 ring-[#0A3323]/10">
                    <Eye size={13} className="text-[#105666]" />
                    {j.views} viewed
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F4D5] px-2.5 py-1 ring-1 ring-[#0A3323]/10">
                    <Bookmark size={13} className="text-[#105666]" />
                    {j.saves} saved
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F4D5] px-2.5 py-1 ring-1 ring-[#0A3323]/10">
                    <Share2 size={13} className="text-[#105666]" />
                    {j.shares} shared
                  </span>
                </div>
              </div>
            ))}
          </div>
          <Link to={`${BASE}/jobs`} className={`${secondaryBtn} mt-4 inline-block`}>Manage jobs</Link>
        </Card>

        <Card>
          <h2 className="mb-1 text-xl font-bold">Needs your review</h2>
          <p className="mb-3 text-sm text-[#0A3323]/70">
            Items the system flagged. These are prompts for a human check, not decisions.
          </p>
          {toReview.length === 0 && <p className="text-[#0A3323]/70">Nothing flagged right now.</p>}
          <div className="space-y-3">
            {toReview.map((c) => (
              <RunningBorder key={c.id} tone="flag" className="p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#0A3323]">{c.name}</p>
                    <p className="text-sm text-[#0A3323]/70">{c.flags.length} item(s) to verify</p>
                  </div>
                  <Link to={`${BASE}/intelligence?c=${c.id}`} className={secondaryBtn}>Review</Link>
                </div>
              </RunningBorder>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Link to={`${BASE}/post-job`} className="rounded-lg bg-[#0A3323] px-5 py-2.5 text-sm font-semibold text-[#F7F4D5] hover:bg-[#105666]">Post a job</Link>
        <Link to={`${BASE}/applicants`} className={secondaryBtn}>View applications</Link>
        <Link to={`${BASE}/analytics`} className={secondaryBtn}>See analytics</Link>
      </div>
    </div>
  );
}
