import AppointmentCard from "../components/AppointmentCard";
import "./MyAppointmentsPage.css";

// Placeholder — replace with API fetch in Task 2
const SAMPLE_APPOINTMENTS = [];

export default function MyAppointmentsPage() {
  function handleCancel(appointmentNo) {
    // Placeholder: wire to API in Task 2
    console.log("Cancel requested for:", appointmentNo);
  }

  return (
    <div className="my-appts-container">
      <h2>My Appointments</h2>

      {SAMPLE_APPOINTMENTS.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📅</span>
          <p>No appointments found.</p>
          <p className="empty-sub">Book your first appointment to get started.</p>
        </div>
      ) : (
        <div className="appts-grid">
          {SAMPLE_APPOINTMENTS.map((appt) => (
            <AppointmentCard
              key={appt.appointmentNo}
              {...appt}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
