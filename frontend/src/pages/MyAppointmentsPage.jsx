import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../utils/api";
import AppointmentCard from "../components/AppointmentCard";
import "./MyAppointmentsPage.css";

const STATUS_OPTIONS = ["All", "booked", "checked-in", "in-consultation", "completed", "cancelled"];
const TYPE_OPTIONS = ["All", "in-person", "video"];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  useEffect(() => {
    async function fetchAppointments() {
      setLoading(true);
      setError("");
      try {
        const data = await apiFetch("/api/v1/appointments/my", token);
        setAppointments(data.appointments ?? data);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate("/");
          return;
        }
        setError("Unable to load your appointments. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    fetchAppointments();
  }, [token]);

  async function handleCancel(id) {
    try {
      const data = await apiFetch(`/api/v1/appointments/${id}/cancel`, token, {
        method: "PATCH",
      });
      const updated = data.appointment ?? data;
      setAppointments((prev) =>
        prev.map((a) => (a._id === id ? { ...a, ...updated } : a))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      alert(err.message || "Failed to cancel appointment.");
    }
  }

  const filtered = appointments.filter(
    (a) =>
      (statusFilter === "All" || a.status === statusFilter) &&
      (typeFilter === "All" || a.visitType === typeFilter)
  );

  return (
    <div className="my-appts-container">
      <h2>My Appointments</h2>

      <div className="appts-filters">
        <label>
          Status:
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label>
          Visit Type:
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
      </div>

      {loading && <p className="appts-loading">Loading appointments…</p>}

      {!loading && error && <p className="appts-error">{error}</p>}

      {!loading && !error && filtered.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon">📅</span>
          <p>No appointments found.</p>
          <p className="empty-sub">Book your first appointment to get started.</p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="appts-grid">
          {filtered.map((appt) => (
            <AppointmentCard
              key={appt._id}
              {...appt}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
