import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthPage from "./pages/AuthPage";
import UserDashboard from "./pages/UserDashboard";
import ReportPage from "./pages/ReportPage";
import NearbyNgos from "./pages/NearbyNgos";
import ChatPage from "./pages/ChatPage";
import NgoDashboard from "./pages/NgoDashboard";

export default function App() {
  return <><Navbar /><main className="container"><Routes>
    <Route path="/" element={<Navigate to="/login" replace />} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/signup" element={<AuthPage mode="signup" />} />
    <Route path="/ngo/login" element={<AuthPage mode="ngoLogin" />} />
    <Route path="/ngo/signup" element={<AuthPage mode="ngoSignup" />} />
    <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
    <Route path="/report" element={<ProtectedRoute><ReportPage /></ProtectedRoute>} />
    <Route path="/nearby-ngos" element={<ProtectedRoute><NearbyNgos /></ProtectedRoute>} />
    <Route path="/chat/:reportId" element={<ProtectedRoute type="any"><ChatPage /></ProtectedRoute>} />
    <Route path="/ngo/dashboard" element={<ProtectedRoute type="ngo"><NgoDashboard /></ProtectedRoute>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></main></>;
}
