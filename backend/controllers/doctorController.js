const Doctor = require("../models/Doctor");
const cache = require("../config/cache");

const CACHE_KEY = "doctors:all";

async function getDoctors(req, res, next) {
  try {
    const cached = cache.get(CACHE_KEY);

    if (cached) {
      res.set("X-Cache", "HIT");
      return res.json({ success: true, doctors: cached });
    }

    const doctors = await Doctor.find();
    cache.set(CACHE_KEY, doctors);

    res.set("X-Cache", "MISS");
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

    // Invalidate cache so next GET returns fresh data
    cache.del(CACHE_KEY);

    res.json({ success: true, doctor });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDoctors, updateAvailability };
