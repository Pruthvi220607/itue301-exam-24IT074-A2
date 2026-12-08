import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function DoctorPanel() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/doctors')
      .then((result) => setDoctors(result.doctors))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const toggleAvailability = async (doctor) => {
    setError('');
    try {
      const result = await apiRequest(`/doctors/${doctor._id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ isAvailable: !doctor.isAvailable })
      });
      setDoctors((current) => current.map((item) => item._id === doctor._id ? result.doctor : item));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="page-shell">
      <div className="page-heading">
        <div><span className="section-kicker">DOCTOR TOOLS</span><h1>Doctor panel</h1><p>Manage your clinic availability.</p></div>
        <span className="heading-symbol">✳</span>
      </div>
      {error && <p className="error-message" role="alert">{error}</p>}
      {loading ? <div className="loading-state"><span className="spinner" />Loading doctor tools…</div>
        : <section className="panel doctor-list">
          <h2>Availability</h2>
          <p className="muted">Patients can book only with doctors marked available.</p>
          {doctors.map((doctor) => (
            <div className="doctor-row" key={doctor._id}>
              <div><strong>{doctor.name}</strong><span>{doctor.specialization} · ₹{doctor.consultationFee}</span></div>
              <button type="button" className={`availability-toggle ${doctor.isAvailable ? 'is-available' : ''}`} onClick={() => toggleAvailability(doctor)}>
                {doctor.isAvailable ? 'Available' : 'Unavailable'}
              </button>
            </div>
          ))}
          {!doctors.length && <p className="muted">No doctors have been added yet.</p>}
        </section>}
    </main>
  );
}
