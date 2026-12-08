import { useState } from "react";
import "./BookAppointmentPage.css";

// Temporary sample data — replace with API call in Task 2
const DOCTORS = [
  { id: 1, name: "Dr. Aisha Patel", specialty: "General Physician", consultationFee: 500 },
  { id: 2, name: "Dr. Rohan Mehta", specialty: "Cardiologist", consultationFee: 800 },
  { id: 3, name: "Dr. Sunita Rao", specialty: "Dermatologist", consultationFee: 600 },
  { id: 4, name: "Dr. Vikram Nair", specialty: "Orthopedic", consultationFee: 700 },
];

const TIME_SLOTS = [
  "09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30",
];

export default function BookAppointmentPage() {
  const [form, setForm] = useState({
    doctorId: "",
    date: "",
    timeSlot: "",
    visitType: "in-person",
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const selectedDoctor = DOCTORS.find((d) => d.id === Number(form.doctorId));

  // Live fee calculation — derived directly from state, not stored separately
  const payableFee = selectedDoctor
    ? form.visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSubmitted(false);
    setError("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.doctorId || !form.date || !form.timeSlot) {
      setError("Please fill in all fields.");
      return;
    }
    // Placeholder: replace with API call in Task 2
    setSubmitted(true);
  }

  return (
    <div className="book-container">
      <div className="book-card">
        <h2>Book an Appointment</h2>

        <form onSubmit={handleSubmit} className="book-form">
          <label>Doctor</label>
          <select name="doctorId" value={form.doctorId} onChange={handleChange}>
            <option value="">-- Select Doctor --</option>
            {DOCTORS.map((d) => (
              <option key={d.id} value={d.id}>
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

          {error && <p className="form-error">{error}</p>}

          {submitted && (
            <p className="form-success">
              ✅ Appointment request submitted! (Backend integration in Task 2)
            </p>
          )}

          <button type="submit" className="submit-btn">Confirm Booking</button>
        </form>
      </div>
    </div>
  );
}
