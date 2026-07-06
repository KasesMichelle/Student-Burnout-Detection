import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import {
  getCounselors, bookAppointment, getMyAppointments, cancelAppointment,
} from '../services/api';
import './Counsellor.css';

const TIME_SLOTS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00'];

const STATUS_CLASS = {
  Pending: 'moderate',
  Confirmed: 'low',
  Completed: 'low',
  Cancelled: 'high',
};

export default function Counsellor() {
  const [counselors, setCounselors]     = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [submitting, setSubmitting]     = useState(false);
  const [feedback, setFeedback]         = useState(null);

  const [form, setForm] = useState({
    counselor_id: '',
    appointment_date: '',
    time_slot: '',
    reason: '',
  });

  function loadData() {
    Promise.all([getCounselors(), getMyAppointments()])
      .then(([cData, aData]) => {
        setCounselors(cData.counselors || []);
        setAppointments(aData.appointments || []);
      })
      .catch(() => setFeedback({ type: 'error', text: 'Failed to load data. Check the backend.' }))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadData(); }, []);

  const selected = counselors.find((c) => String(c.counselor_id) === String(form.counselor_id));

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFeedback(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.counselor_id || !form.appointment_date || !form.time_slot) {
      setFeedback({ type: 'error', text: 'Pick a counsellor, a date and a time slot.' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await bookAppointment(form);
      setFeedback({ type: 'success', text: res.message });
      setForm({ counselor_id: '', appointment_date: '', time_slot: '', reason: '' });
      loadData();
    } catch (err) {
      const msg = err.response?.data?.message || 'Booking failed. Try again.';
      setFeedback({ type: 'error', text: msg });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel(id) {
    try {
      await cancelAppointment(id);
      loadData();
    } catch (_) {}
  }

  const today = new Date().toISOString().split('T')[0];

  return (
    <>
      <Navbar />
      <div className="counsellor-page">
        <div className="counsellor-hero">
          <p className="counsellor-eyebrow">Student wellness office</p>
          <h1>Book a counselling session</h1>
          <p className="counsellor-sub">
            Sessions are free and confidential. Booking takes under a minute.
            Reaching out early shortens recovery time.
          </p>
        </div>

        <div className="counsellor-grid">
          <div className="card booking-card">
            <h3>New appointment</h3>

            {feedback && <div className={`alert ${feedback.type}`}>{feedback.text}</div>}

            <form onSubmit={handleSubmit}>
              <div className="field">
                <label>Counsellor</label>
                <select
                  value={form.counselor_id}
                  onChange={(e) => handleChange('counselor_id', e.target.value)}
                >
                  <option value="">Select a counsellor...</option>
                  {counselors.map((c) => (
                    <option key={c.counselor_id} value={c.counselor_id}>
                      {c.full_name} — {c.specialty}
                    </option>
                  ))}
                </select>
                {selected && (
                  <span className="hint">
                    {selected.title}. Available: {selected.available_days}.
                  </span>
                )}
              </div>

              <div className="field">
                <label>Date</label>
                <input
                  type="date"
                  min={today}
                  value={form.appointment_date}
                  onChange={(e) => handleChange('appointment_date', e.target.value)}
                />
              </div>

              <div className="field">
                <label>Time slot</label>
                <div className="slot-grid">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      type="button"
                      key={slot}
                      className={`slot-btn ${form.time_slot === slot ? 'selected' : ''}`}
                      onClick={() => handleChange('time_slot', slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label>What would you like to talk about? (optional)</label>
                <textarea
                  rows="3"
                  placeholder="Exam stress and trouble sleeping"
                  value={form.reason}
                  onChange={(e) => handleChange('reason', e.target.value)}
                />
                <span className="hint">Shared only with your counsellor.</span>
              </div>

              <button type="submit" className="btn-primary" disabled={submitting} style={{ width: '100%', justifyContent: 'center' }}>
                {submitting ? <span className="spinner" /> : null}
                {submitting ? 'Booking...' : 'Book appointment'}
              </button>
            </form>
          </div>

          <div className="card appts-card">
            <h3>Your appointments</h3>
            {loading && <p className="appts-empty">Loading...</p>}
            {!loading && appointments.length === 0 && (
              <p className="appts-empty">No appointments yet. Book your first session on the left.</p>
            )}
            {appointments.map((a) => (
              <div key={a.appointment_id} className="appt-item">
                <div className="appt-main">
                  <p className="appt-counselor">{a.counselor_name}</p>
                  <p className="appt-when">
                    {String(a.appointment_date).slice(0, 10)} at {a.time_slot}
                  </p>
                  {a.reason && <p className="appt-reason">"{a.reason}"</p>}
                </div>
                <div className="appt-side">
                  <span className={`badge ${STATUS_CLASS[a.status] || 'moderate'}`}>{a.status}</span>
                  {(a.status === 'Pending' || a.status === 'Confirmed') && (
                    <button className="appt-cancel" onClick={() => handleCancel(a.appointment_id)}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="crisis-strip">
          <p>
            If you feel in crisis or unsafe right now, do not wait for an appointment.
            Contact your campus security desk, go to the nearest health facility,
            or call a trusted person immediately.
          </p>
        </div>
      </div>
    </>
  );
}