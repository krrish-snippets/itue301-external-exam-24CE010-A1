const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

async function createAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: "Doctor not found" });
    }

    // Basic fee calculation — detailed rules in Task 4
    const fee = visitType === "video"
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee;

    // Simple sequential appointment number — compound duplicate check in Task 4
    const count = await Appointment.countDocuments();
    const appointmentNo = count + 1;

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date,
      timeSlot,
      visitType,
      fee,
    });

    res.status(201).json({ success: true, appointment });
  } catch (err) {
    next(err);
  }
}

async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate("doctorId", "name specialty consultationFee")
      .sort({ createdAt: -1 });

    // Flatten doctorName for AppointmentCard compatibility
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

    // Ownership check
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
    const VALID = ["booked", "checked-in", "in-consultation", "completed", "cancelled"];

    if (!status || !VALID.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value" });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }

    res.json({ success: true, appointment });
  } catch (err) {
    next(err);
  }
}

module.exports = { createAppointment, getMyAppointments, cancelAppointment, updateStatus };
