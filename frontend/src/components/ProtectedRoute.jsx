import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, requireRole }) {
  const { token, role } = useAuth();

  if (!token) return <Navigate to="/" replace />;
  if (requireRole && role !== requireRole) {
    return <Navigate to="/my-appointments" replace />;
  }

  return children;
}
