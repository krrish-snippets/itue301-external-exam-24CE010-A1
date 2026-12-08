const Doctor = require("../models/Doctor");

async function getDoctors(req, res, next) {
  try {
    const doctors = await Doctor.find();
    res.json({ success: true, doctors });
  } catch (err) {
    next(err);
  }
}

async function updateAvailability(req, res, next) {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: "Doctor not found" });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    res.json({ success: true, doctor });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDoctors, updateAvailability };
