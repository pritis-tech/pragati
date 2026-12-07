import { Routes, Route, Navigate } from "react-router-dom";
import RecruiterDashboard from "../pages/recruiter/RecruiterDashboard";
import Overview from "../pages/recruiter/Overview";
import CompanyProfile from "../pages/recruiter/CompanyProfile";
import ManageJobs from "../pages/recruiter/ManageJobs";
import PostJob from "../pages/recruiter/PostJob";
import Applicants from "../pages/recruiter/Applicants";
import CandidateIntelligence from "../pages/recruiter/CandidateIntelligence";
import Screening from "../pages/recruiter/Screening";
import InterviewQuestions from "../pages/recruiter/InterviewQuestions";
import Analytics from "../pages/recruiter/Analytics";
import Settings from "../pages/recruiter/Settings";

export default function RecruiterRoutes() {
  return (
    <Routes>
      <Route element={<RecruiterDashboard />}>
        <Route index element={<Overview />} />
        <Route path="company" element={<CompanyProfile />} />
        <Route path="jobs" element={<ManageJobs />} />
        <Route path="post-job" element={<PostJob />} />
        <Route path="applicants" element={<Applicants />} />
        <Route path="intelligence" element={<CandidateIntelligence />} />
        <Route path="screening" element={<Screening />} />
        <Route path="interviews" element={<InterviewQuestions />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/recruiter/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
