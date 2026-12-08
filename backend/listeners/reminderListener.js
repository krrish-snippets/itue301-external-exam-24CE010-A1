const appointmentEvents = require("../events/appointmentEvents");

function registerReminderListener() {
  appointmentEvents.on("appointment-booked", async ({ appointmentNo, doctorName, date, timeSlot }) => {
    try {
      console.log(`[REMINDER] start  | ${new Date().toISOString()} | Appt: ${appointmentNo} | Dr. ${doctorName} | ${date} ${timeSlot}`);

      // Simulate SMS sending — 2 second async delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log(`[REMINDER] done   | ${new Date().toISOString()} | Appt: ${appointmentNo}`);
    } catch (err) {
      // Never crash the server on listener error
      console.error(`[REMINDER] error  | ${err.message}`);
    }
  });
}

module.exports = registerReminderListener;
