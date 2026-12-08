import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  const loadAppointments = useCallback(async () => {
    setError('');
    try {
      const result = await apiRequest('/appointments/my', { token });
      setAppointments(result.appointments);
    } catch (requestError) {
      if (requestError.status === 401) logout();
      setError('Unable to load your appointments. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [token, logout]);

  useEffect(() => { loadAppointments(); }, [loadAppointments]);

  const visibleAppointments = useMemo(() => appointments.filter((appointment) =>
    (statusFilter === 'All' || appointment.status === statusFilter) &&
    (typeFilter === 'All' || appointment.visitType === typeFilter)
  ), [appointments, statusFilter, typeFilter]);

  const cancelAppointment = async (appointmentNo) => {
    const selected = appointments.find((appointment) => appointment.appointmentNo === appointmentNo);
    if (!selected) return;
    try {
      const result = await apiRequest(`/appointments/${selected._id}/cancel`, { method: 'PATCH', token });
      setAppointments((current) => current.map((item) =>
        item._id === result.appointment._id ? { ...item, ...result.appointment } : item
      ));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="page-shell">
      <div className="page-heading">
        <div><span className="section-kicker">YOUR CARE AT A GLANCE</span><h1>My appointments</h1><p>Review upcoming visits and manage your bookings.</p></div>
        <span className="heading-symbol">✳</span>
      </div>
      <div className="filter-bar">
        <label>Status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((value) => <option key={value} value={value}>{value === 'All' ? 'All statuses' : value}</option>)}
          </select>
        </label>
        <label>Visit type
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
            <option value="All">All visit types</option><option value="in-person">In person</option><option value="video">Video</option>
          </select>
        </label>
      </div>
      {loading ? <div className="loading-state"><span className="spinner" />Loading your appointments…</div>
        : error ? <div className="notice error-notice" role="alert">{error}</div>
          : visibleAppointments.length ? <div className="appointment-list">
            {visibleAppointments.map((appointment) => (
              <AppointmentCard
                key={appointment._id}
                appointmentNo={appointment.appointmentNo}
                doctorName={appointment.doctorId?.name}
                specialization={appointment.doctorId?.specialization}
                date={appointment.date}
                timeSlot={appointment.timeSlot}
                visitType={appointment.visitType}
                status={appointment.status}
                fee={appointment.fee}
                onCancel={cancelAppointment}
              />
            ))}
          </div> : <div className="empty-state"><span className="empty-icon">✳</span><h2>No appointments found</h2><p>When you book a visit, it will appear here.</p></div>}
    </main>
  );
}
