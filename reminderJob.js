const cron = require('node-cron');
const Appointment = require('../models/Appointment');
const { notifyUser } = require('./notify');

// Sends a reminder SMS to the patient's registered mobile number
// for confirmed appointments starting within REMINDER_HOURS_BEFORE hours.
async function runReminderCheck() {
  const hours = Number(process.env.REMINDER_HOURS_BEFORE || 24);
  const now = new Date();
  const until = new Date(now.getTime() + hours * 60 * 60 * 1000);
  const due = await Appointment.find({
    status: 'Confirmed',
    reminderSent: false,
    startAt: { $gt: now, $lte: until }
  })
    .populate('patient')
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } });

  let sent = 0;
  for (const appt of due) {
    if (!appt.patient || !appt.doctor?.user?.name) continue;
    const claimed = await Appointment.findOneAndUpdate(
      { _id: appt._id, status: 'Confirmed', reminderSent: false, startAt: { $gt: now, $lte: until } },
      { $set: { reminderSent: true } }
    );
    if (!claimed) continue;

    try {
      const notification = await notifyUser(appt.patient, {
        title: 'Appointment reminder',
        type: 'reminder',
        message: `Reminder: you have an appointment with Dr. ${appt.doctor.user.name} on ${appt.date} at ${appt.time}. Please arrive 10 minutes early.`
      });
      if (notification.delivery === 'failed') {
        await Appointment.updateOne({ _id: appt._id, reminderSent: true }, { $set: { reminderSent: false } });
        continue;
      }
      sent += 1;
    } catch (err) {
      await Appointment.updateOne({ _id: appt._id, reminderSent: true }, { $set: { reminderSent: false } });
      throw err;
    }
  }
  if (sent) console.log(`Reminders sent: ${sent}`);
  return sent;
}

function startReminderJob() {
  const hours = Number(process.env.REMINDER_HOURS_BEFORE || 24);
  cron.schedule('*/15 * * * *', async () => {
    try {
      await runReminderCheck();
    } catch (err) {
      console.error('Reminder job error:', err.message);
    }
  });
  // Also run once shortly after boot so due reminders aren't delayed 15 min
  setTimeout(() => runReminderCheck().catch((e) => console.error('Initial reminder check error:', e.message)), 5000);
  console.log(`Reminder job started (every 15 min, ${hours}h before appointment)`);
}

module.exports = { startReminderJob, runReminderCheck };
