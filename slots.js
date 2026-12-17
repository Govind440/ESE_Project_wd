const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}
function toHHMM(mins) {
  const h = String(Math.floor(mins / 60)).padStart(2, '0');
  const m = String(mins % 60).padStart(2, '0');
  return `${h}:${m}`;
}

// Build all slots for a doctor on a given date (YYYY-MM-DD)
function buildSlots(doctor, dateStr) {
  const dayName = DAYS[new Date(`${dateStr}T00:00:00+05:30`).getDay()];
  const windows = doctor.availability.filter((a) => a.day === dayName);
  const slots = [];
  windows.forEach((w) => {
    for (let t = toMinutes(w.start); t + doctor.slotMinutes <= toMinutes(w.end); t += doctor.slotMinutes) {
      slots.push(toHHMM(t));
    }
  });
  return slots;
}

// IST-aware Date from date + time strings
function istDate(dateStr, timeStr) {
  return new Date(`${dateStr}T${timeStr}:00+05:30`);
}

module.exports = { buildSlots, istDate };
