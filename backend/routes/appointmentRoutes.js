const express = require("express");
const {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  updateStatus,
} = require("../controllers/appointmentController");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");

const router = express.Router();

// Patient: create appointment
router.post("/", authGuard, authorize("patient"), validateAppointment, createAppointment);

// Patient: get own appointments
router.get("/my", authGuard, authorize("patient"), getMyAppointments);

// Owner: cancel appointment (ownership verified inside controller)
router.patch("/:id/cancel", authGuard, cancelAppointment);

// Doctor: update appointment status
router.patch("/:id/status", authGuard, authorize("doctor"), updateStatus);

module.exports = router;
