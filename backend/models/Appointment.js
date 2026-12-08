const mongoose = require("mongoose");

const VALID_SLOTS = ["09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30"];
const VALID_STATUSES = ["booked","checked-in","in-consultation","completed","cancelled"];

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: { type: Number },
    patientId:     { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    doctorId:      { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    date:          { type: String, required: true },
    timeSlot:      { type: String, enum: VALID_SLOTS, required: true },
    visitType:     { type: String, enum: ["in-person", "video"], required: true },
    status:        { type: String, enum: VALID_STATUSES, default: "booked" },
    fee:           { type: Number },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Appointment", appointmentSchema);
