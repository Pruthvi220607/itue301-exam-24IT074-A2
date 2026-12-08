const statusClass = {
  booked: 'status-booked',
  'checked-in': 'status-checked',
  'in-consultation': 'status-consultation',
  completed: 'status-completed',
  cancelled: 'status-cancelled'
};

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC'
  }).format(date);
}

export default function AppointmentCard({
  appointmentNo, doctorName, specialization, date, timeSlot, visitType, status, fee, onCancel
}) {
  const safeStatus = statusClass[status] ? status : 'booked';
  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <div>
          <p className="eyebrow">Appointment number</p>
          <strong className="appointment-number">{appointmentNo}</strong>
        </div>
        <span className={`status-pill ${statusClass[safeStatus]}`}>{safeStatus}</span>
      </div>
      <div className="appointment-details">
        <div><span>Doctor</span><strong>{doctorName || 'Doctor details unavailable'}</strong></div>
        <div><span>Specialty</span><strong>{specialization || '—'}</strong></div>
        <div><span>Date &amp; time</span><strong>{formatDate(date)} · {timeSlot}</strong></div>
        <div><span>Consultation fee</span><strong>₹{fee}</strong></div>
      </div>
      <div className="card-footer">
        {visitType === 'video' && <span className="video-tag">VIDEO</span>}
        {status === 'booked' && onCancel && (
          <button className="button button-danger button-small" type="button" onClick={() => onCancel(appointmentNo)}>
            Cancel appointment
          </button>
        )}
      </div>
    </article>
  );
}
