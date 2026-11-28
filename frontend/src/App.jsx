import React from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import LandingPage from "./pages/public/LandingPage";

const PlaceholderAuthView = ({ mode }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#041318] text-white flex flex-col items-center justify-center p-6 text-center">
      <p className="text-amber-300 text-xs uppercase tracking-widest mb-2">
        Phase 3 Auth Route Ready
      </p>
      <h1 className="text-3xl font-bold font-editorial mb-4 capitalize">
        {mode} Page
      </h1>
      <button
        onClick={() => navigate("/")}
        className="px-6 py-2.5 rounded-full bg-teal-600 hover:bg-teal-500 text-sm font-semibold transition-colors cursor-pointer"
      >
        ← Back to Landing Page
      </button>
    </div>
  );
};

const LandingRoute = () => {
  const navigate = useNavigate();
  return <LandingPage onNavigate={(target) => navigate(`/${target}`)} />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingRoute />} />
        <Route path="/login" element={<PlaceholderAuthView mode="login" />} />
        <Route path="/register" element={<PlaceholderAuthView mode="register" />} />
        <Route path="*" element={<LandingRoute />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;