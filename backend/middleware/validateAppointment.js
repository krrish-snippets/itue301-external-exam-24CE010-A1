const mongoose = require("mongoose");

const VALID_SLOTS = ["09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30"];

function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
    return res.status(400).json({ success: false, message: "Invalid or missing doctorId" });
  }

  if (!date) {
    return res.status(400).json({ success: false, message: "Date is required" });
  }

  const appointmentDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (isNaN(appointmentDate.getTime()) || appointmentDate < today) {
    return res.status(400).json({ success: false, message: "Date must be today or in the future" });
  }

  if (!timeSlot || !VALID_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `timeSlot must be one of: ${VALID_SLOTS.join(", ")}`,
    });
  }

  if (!visitType || !["in-person", "video"].includes(visitType)) {
    return res.status(400).json({ success: false, message: "visitType must be in-person or video" });
  }

  next();
}

module.exports = validateAppointment;
