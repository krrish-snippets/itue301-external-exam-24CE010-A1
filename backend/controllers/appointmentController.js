const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const appointmentEvents = require("../events/appointmentEvents");

// Forward-only status transition map
const NEXT_STATUS = {
  "booked":          "checked-in",
  "checked-in":      "in-consultation",
  "in-consultation": "completed",
};

function toMidnightUTC(dateStr) {
  const d = new Date(dateStr);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function generateAppointmentNo() {
  const ts = Date.now();
  const rand = Math.floor(Math.random() * 900) + 100; // 3 digits
  return `MS${ts}${rand}`;
}

async function createAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    // 1. Doctor exists and is available
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(400).json({ success: false, message: "Doctor not found" });
    }
    if (!doctor.isAvailable) {
      return res.status(400).json({ success: false, message: "Doctor is not available" });
    }

    // 2. Normalise date to midnight UTC
    const appointmentDate = toMidnightUTC(date);

    // 3. Duplicate slot check — same doctor, date, timeSlot, non-cancelled
    const conflict = await Appointment.findOne({
      doctorId,
      date: appointmentDate,
      timeSlot,
      status: { $ne: "cancelled" },
    });
    if (conflict) {
      return res.status(409).json({ success: false, message: "This time slot is already booked" });
    }

    // 4. Server-side fee — ignore any client-supplied fee
    const fee = visitType === "video"
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee;

    // 5. Unique appointment number
    const appointmentNo = generateAppointmentNo();

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date: appointmentDate,
      timeSlot,
      visitType,
      fee,
    });

    // Respond immediately — do not await the reminder
    res.status(201).json({ success: true, appointment });

    // Emit event after response is sent — listener runs asynchronously
    appointmentEvents.emit("appointment-booked", {
      appointmentNo,
      doctorName: doctor.name,
      date: appointmentDate.toISOString().split("T")[0],
      timeSlot,
    });
  } catch (err) {
    next(err);
  }
}

async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate("doctorId", "name specialization")
      .sort({ date: -1 });

    const result = appointments.map((a) => {
      const obj = a.toObject();
      obj.doctorName = obj.doctorId?.name || "Unknown";
      return obj;
    });

    res.json({ success: true, appointments: result });
  } catch (err) {
    next(err);
  }
}

async function cancelAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not your appointment" });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({ success: false, message: "Only booked appointments can be cancelled" });
    }

    appointment.status = "cancelled";
    await appointment.save();

    res.json({ success: true, appointment });
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const { status } = req.body;

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }

    const allowed = NEXT_STATUS[appointment.status];
    if (!allowed || status !== allowed) {
      return res.status(400).json({
        success: false,
        message: `Cannot transition from '${appointment.status}' to '${status}'. Expected next: '${allowed || "none"}'`,
      });
    }

    appointment.status = status;
    await appointment.save();

    res.json({ success: true, appointment });
  } catch (err) {
    next(err);
  }
}

module.exports = { createAppointment, getMyAppointments, cancelAppointment, updateStatus };
