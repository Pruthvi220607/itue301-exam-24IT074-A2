import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import { TIME_SLOTS } from '../utils';

function todayString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorLoading, setDoctorLoading] = useState(true);
  const [loadingError, setLoadingError] = useState('');
  const [form, setForm] = useState({ doctorId: '', date: todayString(), timeSlot: '', visitType: 'in-person' });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/doctors')
      .then((result) => { if (active) setDoctors(result.doctors); })
      .catch((requestError) => { if (active) setLoadingError(requestError.message); })
      .finally(() => { if (active) setDoctorLoading(false); });
    return () => { active = false; };
  }, []);

  const selectedDoctor = doctors.find((doctor) => doctor._id === form.doctorId);
  const payableFee = useMemo(() => {
    if (!selectedDoctor) return null;
    return form.visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee;
  }, [selectedDoctor, form.visitType]);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const result = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: JSON.stringify(form)
      });
      setMessage(`Appointment booked successfully. Your appointment number is ${result.appointment.appointmentNo}.`);
      setForm((current) => ({ ...current, timeSlot: '' }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="page-heading">
        <div><span className="section-kicker">PLAN YOUR VISIT</span><h1>Book an appointment</h1><p>Choose your specialist and a time that works for you.</p></div>
        <span className="heading-symbol">✳</span>
      </div>
      <section className="panel booking-panel">
        <form className="form-stack" onSubmit={submit}>
          <label>Choose a doctor
            <select name="doctorId" value={form.doctorId} onChange={update} required disabled={doctorLoading || !!loadingError}>
              <option value="">{doctorLoading ? 'Loading doctors…' : 'Select a specialist'}</option>
              {doctors.filter((doctor) => doctor.isAvailable).map((doctor) => (
                <option key={doctor._id} value={doctor._id}>{doctor.name} · {doctor.specialization} · ₹{doctor.consultationFee}</option>
              ))}
            </select>
          </label>
          {loadingError && <p className="error-message" role="alert">{loadingError}</p>}
          {!doctorLoading && !loadingError && doctors.every((doctor) => !doctor.isAvailable) && <p className="notice">No doctors are currently accepting appointments.</p>}
          <div className="form-row">
            <label>Date<input type="date" name="date" min={todayString()} value={form.date} onChange={update} required /></label>
            <label>Time slot
              <select name="timeSlot" value={form.timeSlot} onChange={update} required>
                <option value="">Select a time</option>
                {TIME_SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
              </select>
            </label>
          </div>
          <fieldset className="visit-type">
            <legend>Visit type</legend>
            <label className="radio-card"><input type="radio" name="visitType" value="in-person" checked={form.visitType === 'in-person'} onChange={update} /><span><strong>In person</strong><small>Visit the clinic</small></span></label>
            <label className="radio-card"><input type="radio" name="visitType" value="video" checked={form.visitType === 'video'} onChange={update} /><span><strong>Video visit</strong><small>Consult online · 20% off</small></span></label>
          </fieldset>
          <div className="fee-summary"><span>Payable fee</span><strong>{payableFee === null ? 'Choose a doctor' : `₹${payableFee}`}</strong></div>
          {message && <p className="success-message" role="status">{message}</p>}
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="button button-primary button-wide" disabled={submitting || doctorLoading || !!loadingError || !selectedDoctor}>
            {submitting ? 'Booking…' : 'Confirm appointment'}
          </button>
        </form>
      </section>
    </main>
  );
}
