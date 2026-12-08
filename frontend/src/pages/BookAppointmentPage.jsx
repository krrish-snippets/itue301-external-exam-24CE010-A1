import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../utils/api";
import "./BookAppointmentPage.css";

const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30",
];

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorsError, setDoctorsError] = useState("");

  const [form, setForm] = useState({
    doctorId: "",
    date: "",
    timeSlot: "",
    visitType: "in-person",
  });
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [appointmentNo, setAppointmentNo] = useState(null);

  useEffect(() => {
    async function fetchDoctors() {
      setDoctorsLoading(true);
      setDoctorsError("");
      try {
        const data = await apiFetch("/api/v1/doctors", token);
        setDoctors(data.doctors ?? data);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate("/");
          return;
        }
        setDoctorsError("Unable to load doctors. Please refresh.");
      } finally {
        setDoctorsLoading(false);
      }
    }
    fetchDoctors();
  }, [token]);

  const selectedDoctor = doctors.find((d) => d._id === form.doctorId);

  // Live fee — derived during render, not stored in state
  const payableFee = selectedDoctor
    ? form.visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setBookingError("");
    setAppointmentNo(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.doctorId || !form.date || !form.timeSlot) {
      setBookingError("Please fill in all fields.");
      return;
    }
    setSubmitting(true);
    setBookingError("");
    setAppointmentNo(null);
    try {
      const data = await apiFetch("/api/v1/appointments", token, {
        method: "POST",
        body: JSON.stringify({
          doctorId: form.doctorId,
          date: form.date,
          timeSlot: form.timeSlot,
          visitType: form.visitType,
        }),
      });
      setAppointmentNo(data.appointment?.appointmentNo ?? data.appointmentNo);
      setForm({ doctorId: "", date: "", timeSlot: "", visitType: "in-person" });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setBookingError(err.message || "Booking failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="book-container">
      <div className="book-card">
        <h2>Book an Appointment</h2>

        {doctorsLoading && <p className="book-loading">Loading doctors…</p>}
        {doctorsError && <p className="form-error">{doctorsError}</p>}

        {!doctorsLoading && !doctorsError && (
          <form onSubmit={handleSubmit} className="book-form">
            <label>Doctor</label>
            <select name="doctorId" value={form.doctorId} onChange={handleChange}>
              <option value="">-- Select Doctor --</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} — {d.specialty}
                </option>
              ))}
            </select>

            <label>Date</label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              min={new Date().toISOString().split("T")[0]}
            />

            <label>Time Slot</label>
            <select name="timeSlot" value={form.timeSlot} onChange={handleChange}>
              <option value="">-- Select Time --</option>
              {TIME_SLOTS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            <label>Visit Type</label>
            <div className="visit-type-group">
              {["in-person", "video"].map((vt) => (
                <label key={vt} className="radio-label">
                  <input
                    type="radio"
                    name="visitType"
                    value={vt}
                    checked={form.visitType === vt}
                    onChange={handleChange}
                  />
                  {vt === "video" ? "📹 Video" : "🏥 In-Person"}
                </label>
              ))}
            </div>

            {payableFee !== null && (
              <div className="fee-display">
                <span>Payable Fee:</span>
                <strong>₹{payableFee}</strong>
                {form.visitType === "video" && (
                  <span className="fee-note">(20% video discount applied)</span>
                )}
              </div>
            )}

            {bookingError && <p className="form-error">{bookingError}</p>}

            {appointmentNo && (
              <p className="form-success">
                ✅ Appointment booked! Appointment No: <strong>#{appointmentNo}</strong>
              </p>
            )}

            <button type="submit" className="submit-btn" disabled={submitting}>
              {submitting ? "Booking…" : "Confirm Booking"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
