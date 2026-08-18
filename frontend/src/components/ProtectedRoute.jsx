import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, type = "user" }) {
  const auth = useAuth();
  if (!auth?.token || (type !== "any" && auth.userType !== type)) return <Navigate to={type === "ngo" ? "/ngo/login" : "/login"} replace />;
  return children;
}
