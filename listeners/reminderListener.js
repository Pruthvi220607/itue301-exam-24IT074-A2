const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', (appointment) => {
  try {
    const startedAt = new Date().toISOString();
    console.log(`[REMINDER] start ${startedAt} appointment=${appointment.appointmentNo}`);
    setTimeout(() => {
      try {
        console.log(`[REMINDER] done ${new Date().toISOString()} appointment=${appointment.appointmentNo} doctor=${appointment.doctorName} date=${appointment.date} time=${appointment.timeSlot}`);
      } catch (error) {
        console.error('[REMINDER] failed:', error);
      }
    }, 2000);
  } catch (error) {
    console.error('[REMINDER] failed to schedule:', error);
  }
});
