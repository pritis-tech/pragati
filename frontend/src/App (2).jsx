import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import LandingPage from "./pages/public/LandingPage";

// Recruiter workspace lives in its own module and is lazy-loaded only when needed
const RecruiterRoutes = lazy(() => import("./routes/RecruiterRoutes"));

function RecruiterLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F4D5] text-sm font-semibold text-[#0A3323]">
      Loading recruiter workspace...
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          <Route
            path="/recruiter/dashboard/*"
            element={
              <Suspense fallback={<RecruiterLoader />}>
                <RecruiterRoutes />
              </Suspense>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
