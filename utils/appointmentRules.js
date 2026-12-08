const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30'
];
const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

function calculateFee(consultationFee, visitType) {
  return visitType === 'video' ? Math.round(consultationFee * 0.8) : consultationFee;
}

function normalizeAppointmentDate(value) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
}

function nextStatus(current) {
  const index = STATUS_FLOW.indexOf(current);
  return index < 0 || index === STATUS_FLOW.length - 1 ? null : STATUS_FLOW[index + 1];
}

module.exports = { TIME_SLOTS, STATUS_FLOW, calculateFee, normalizeAppointmentDate, nextStatus };
