import "./AppointmentCard.css";

const STATUS_COLORS = {
  booked: "#1a73e8",
  "checked-in": "#00897b",
  "in-consultation": "#f57c00",
  completed: "#2e7d32",
  cancelled: "#757575",
};

function formatDate(dateStr) {
  const d = new Date(dateStr);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const pillColor = STATUS_COLORS[status] || "#757575";

  return (
    <div className="appt-card">
      <div className="appt-card-header">
        <span className="appt-no">#{appointmentNo}</span>
        <span
          className="appt-status-pill"
          style={{ background: pillColor }}
        >
          {status}
        </span>
      </div>

      <div className="appt-card-body">
        <p><strong>Doctor:</strong> {doctorName}</p>
        <p><strong>Date:</strong> {formatDate(date)}</p>
        <p><strong>Time:</strong> {timeSlot}</p>
        <p>
          <strong>Visit:</strong> {visitType}
          {visitType === "video" && (
            <span className="video-tag">📹 VIDEO</span>
          )}
        </p>
        <p><strong>Fee:</strong> ₹{fee}</p>
      </div>

      {status === "booked" && (
        <button
          className="cancel-btn"
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel Appointment
        </button>
      )}
    </div>
  );
}
