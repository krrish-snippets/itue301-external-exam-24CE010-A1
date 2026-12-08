const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    name:            { type: String, required: true, trim: true },
    specialty:       { type: String, required: true, trim: true },
    consultationFee: { type: Number, required: true },
    isAvailable:     { type: Boolean, default: true },
    userId:          { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Doctor", doctorSchema);
