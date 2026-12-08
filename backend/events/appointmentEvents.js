const { EventEmitter } = require("events");

class AppointmentEvents extends EventEmitter {}

// Single shared instance — registered once at server startup
const appointmentEvents = new AppointmentEvents();

module.exports = appointmentEvents;
