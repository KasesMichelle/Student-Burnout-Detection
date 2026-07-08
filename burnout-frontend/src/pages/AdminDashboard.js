import React, { useEffect, useMemo, useState } from 'react';
import Navbar from '../components/Navbar';
import {
  adminGetStudents, adminGetAppointments, adminUpdateAppointmentStatus,
  adminSetStudentStatus, adminResetStudentPassword, adminDeleteStudent, adminSendAlert,
  adminGetCounselors, adminAddCounselor, adminUpdateCounselor, adminDeleteCounselor,
} from '../services/api';
import './AdminDashboard.css';

const LEVEL_CLASS = { Low: 'low', Moderate: 'moderate', High: 'high' };
const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
const DORMANT_DAYS = 14;
const EMPTY_COUNSELOR = { full_name: '', title: '', specialty: '', available_days: '' };

function daysSince(dateStr) {
  if (!dateStr) return Infinity;
  return (Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24);
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [counselors, setCounselors] = useState([]);
  const [tab, setTab] = useState('students');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [modal, setModal] = useState(null);
  // modal shapes:
  //  { type: 'password', student }
  //  { type: 'alert', student }
  //  { type: 'delete-student', student }
  //  { type: 'counselor-form', counselor | null }
  //  { type: 'delete-counselor', counselor }

  function loadAll() {
    setLoading(true);
    Promise.all([adminGetStudents(), adminGetAppointments(), adminGetCounselors()])
      .then(([st, a, c]) => {
        setStudents(st.students);
        setAppointments(a.appointments);
        setCounselors(c.counselors);
      })
      .catch(() => setError('Failed to load admin data.'))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadAll(); }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(t);
  }, [notice]);

  const bookedStudentIds = useMemo(
    () => new Set(appointments.map((a) => a.student_id)),
    [appointments]
  );

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) => s.full_name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q)
    );
  }, [students, search]);

  const totals = useMemo(() => ({
    total: students.length,
    active: students.filter((s) => s.status === 'Active').length,
    inactive: students.filter((s) => s.status === 'Inactive').length,
    highRisk: students.filter((s) => s.latest_level === 'High').length,
  }), [students]);

  async function updateAppointmentStatus(id, status) {
    try {
      await adminUpdateAppointmentStatus(id, status);
      setAppointments((prev) => prev.map((a) => (a.appointment_id === id ? { ...a, status } : a)));
    } catch (_) {
      setError('Failed to update appointment status.');
    }
  }

  async function toggleStudentStatus(student) {
    const next = student.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await adminSetStudentStatus(student.user_id, next);
      setStudents((prev) => prev.map((s) => (s.user_id === student.user_id ? { ...s, status: next } : s)));
      setNotice(`${student.full_name} ${next === 'Active' ? 'reactivated' : 'deactivated'}.`);
    } catch (_) {
      setError('Failed to update account status.');
    }
  }

  async function deleteStudent(student) {
    try {
      await adminDeleteStudent(student.user_id);
      setStudents((prev) => prev.filter((s) => s.user_id !== student.user_id));
      setModal(null);
      setNotice(`${student.full_name}'s profile was deleted.`);
    } catch (_) {
      setError('Failed to delete student.');
    }
  }

  async function resetPassword(student, password) {
    await adminResetStudentPassword(student.user_id, password);
    setModal(null);
    setNotice(`Password reset for ${student.full_name}.`);
  }

  async function sendAlert(student, message) {
    await adminSendAlert(student.user_id, message);
    setModal(null);
    setNotice(`Alert sent to ${student.full_name}.`);
  }

  async function saveCounselor(existing, data) {
    if (existing) {
      await adminUpdateCounselor(existing.counselor_id, data);
      setCounselors((prev) =>
        prev.map((c) => (c.counselor_id === existing.counselor_id ? { ...c, ...data } : c))
      );
      setNotice('Counsellor updated.');
    } else {
      const res = await adminAddCounselor(data);
      setCounselors((prev) => [...prev, { counselor_id: res.counselor_id, ...data }]);
      setNotice('Counsellor added.');
    }
    setModal(null);
  }

  async function removeCounselor(counselor) {
    try {
      await adminDeleteCounselor(counselor.counselor_id);
      setCounselors((prev) => prev.filter((c) => c.counselor_id !== counselor.counselor_id));
      setModal(null);
      setNotice(`${counselor.full_name} removed.`);
    } catch (_) {
      setError('Failed to remove counsellor.');
    }
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="admin-loading">Loading admin dashboard...</div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="admin-page">
        <div className="admin-hero">
          <p className="admin-eyebrow">Admin console</p>
          <h1>User management</h1>
          <p className="admin-sub">Manage student accounts and the counsellor roster.</p>
        </div>

        {error && <div className="alert error">{error}</div>}
        {notice && <div className="alert success">{notice}</div>}

        <div className="admin-stats">
          <div className="card admin-stat">
            <p className="stat-label">Total students</p>
            <p className="stat-value">{totals.total}</p>
          </div>
          <div className="card admin-stat">
            <p className="stat-label">Active</p>
            <p className="stat-value">{totals.active}</p>
          </div>
          <div className="card admin-stat">
            <p className="stat-label">Deactivated</p>
            <p className="stat-value">{totals.inactive}</p>
          </div>
          <div className="card admin-stat high">
            <p className="stat-label">High risk</p>
            <p className="stat-value">{totals.highRisk}</p>
          </div>
        </div>

        <div className="admin-tabs">
          <button className={`admin-tab ${tab === 'students' ? 'active' : ''}`} onClick={() => setTab('students')}>
            Students
          </button>
          <button className={`admin-tab ${tab === 'counsellors' ? 'active' : ''}`} onClick={() => setTab('counsellors')}>
            Counsellors
          </button>
          <button className={`admin-tab ${tab === 'appointments' ? 'active' : ''}`} onClick={() => setTab('appointments')}>
            Appointments
          </button>
        </div>

        {tab === 'students' && (
          <div className="card">
            <div className="admin-toolbar">
              <input
                className="admin-search"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Last active</th>
                    <th>Assessments</th>
                    <th>Risk level</th>
                    <th>Flags</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((s) => {
                    const dormant = daysSince(s.last_login) > DORMANT_DAYS;
                    const needsAttention = s.status === 'Active' && s.latest_level === 'High' && !bookedStudentIds.has(s.user_id);
                    return (
                      <tr key={s.user_id}>
                        <td>{s.full_name}</td>
                        <td className="admin-email">{s.email}</td>
                        <td>
                          <span className={`pill ${s.status === 'Active' ? 'active' : 'inactive'}`}>{s.status}</span>
                        </td>
                        <td className="admin-muted">
                          {s.last_login ? new Date(s.last_login).toLocaleDateString() : 'Never'}
                        </td>
                        <td>{s.total_assessments}</td>
                        <td>
                          {s.latest_level ? (
                            <span className={`badge ${LEVEL_CLASS[s.latest_level]}`}>{s.latest_level}</span>
                          ) : (
                            <span className="admin-none">No data</span>
                          )}
                        </td>
                        <td>
                          <div className="flag-list">
                            {dormant && <span className="flag-badge dormant">Dormant</span>}
                            {needsAttention && <span className="flag-badge warn">Needs check-in</span>}
                          </div>
                        </td>
                        <td>
                          <div className="admin-actions">
                            <button className="btn-ghost btn-sm" onClick={() => setModal({ type: 'alert', student: s })}>
                              Alert
                            </button>
                            <button className="btn-ghost btn-sm" onClick={() => setModal({ type: 'password', student: s })}>
                              Reset password
                            </button>
                            <button className="btn-ghost btn-sm" onClick={() => toggleStudentStatus(s)}>
                              {s.status === 'Active' ? 'Deactivate' : 'Reactivate'}
                            </button>
                            <button className="btn-danger btn-sm" onClick={() => setModal({ type: 'delete-student', student: s })}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filteredStudents.length === 0 && <p className="admin-empty">No students match.</p>}
          </div>
        )}

        {tab === 'counsellors' && (
          <div className="card">
            <div className="admin-toolbar">
              <p className="admin-toolbar-hint">Counsellors shown on the student booking page.</p>
              <button className="btn-primary" onClick={() => setModal({ type: 'counselor-form', counselor: null })}>
                + Add counsellor
              </button>
            </div>
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Title</th>
                    <th>Specialty</th>
                    <th>Available days</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {counselors.map((c) => (
                    <tr key={c.counselor_id}>
                      <td>{c.full_name}</td>
                      <td className="admin-muted">{c.title}</td>
                      <td className="admin-reason">{c.specialty}</td>
                      <td className="admin-muted">{c.available_days}</td>
                      <td>
                        <div className="admin-actions">
                          <button className="btn-ghost btn-sm" onClick={() => setModal({ type: 'counselor-form', counselor: c })}>
                            Edit
                          </button>
                          <button className="btn-danger btn-sm" onClick={() => setModal({ type: 'delete-counselor', counselor: c })}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {counselors.length === 0 && <p className="admin-empty">No counsellors added yet.</p>}
          </div>
        )}

        {tab === 'appointments' && (
          <div className="card">
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Counsellor</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Reason</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((a) => (
                    <tr key={a.appointment_id}>
                      <td>{a.student_name}</td>
                      <td>{a.counselor_name}</td>
                      <td>{String(a.appointment_date).slice(0, 10)}</td>
                      <td>{a.time_slot}</td>
                      <td className="admin-reason">{a.reason || '--'}</td>
                      <td>
                        <select
                          value={a.status}
                          onChange={(e) => updateAppointmentStatus(a.appointment_id, e.target.value)}
                          className="admin-status-select"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {appointments.length === 0 && <p className="admin-empty">No appointments booked yet.</p>}
          </div>
        )}
      </div>

      {modal?.type === 'password' && (
        <PasswordModal student={modal.student} onClose={() => setModal(null)} onSubmit={resetPassword} />
      )}
      {modal?.type === 'alert' && (
        <AlertModal student={modal.student} onClose={() => setModal(null)} onSubmit={sendAlert} />
      )}
      {modal?.type === 'delete-student' && (
        <Modal title={`Delete ${modal.student.full_name}?`} onClose={() => setModal(null)}>
          <p className="modal-warn">
            This permanently deletes the account and all of their assessments, appointments and
            notifications. This cannot be undone.
          </p>
          <div className="modal-actions">
            <button className="btn-ghost" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn-danger" onClick={() => deleteStudent(modal.student)}>Delete profile</button>
          </div>
        </Modal>
      )}
      {modal?.type === 'counselor-form' && (
        <CounselorFormModal
          counselor={modal.counselor}
          onClose={() => setModal(null)}
          onSubmit={saveCounselor}
        />
      )}
      {modal?.type === 'delete-counselor' && (
        <Modal title={`Remove ${modal.counselor.full_name}?`} onClose={() => setModal(null)}>
          <p className="modal-warn">
            This removes the counsellor from the booking page and cancels their existing appointments.
          </p>
          <div className="modal-actions">
            <button className="btn-ghost" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn-danger" onClick={() => removeCounselor(modal.counselor)}>Remove</button>
          </div>
        </Modal>
      )}
    </>
  );
}

function PasswordModal({ student, onClose, onSubmit }) {
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (password.length < 6) {
      setErr('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      await onSubmit(student, password);
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Failed to reset password.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={`Reset password — ${student.full_name}`} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {err && <div className="alert error">{err}</div>}
        <div className="field">
          <label>New password</label>
          <input
            type="text"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setErr(''); }}
            autoFocus
          />
          <span className="hint">Share this with the student securely.</span>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? <span className="spinner" /> : null}
            Set password
          </button>
        </div>
      </form>
    </Modal>
  );
}

const ALERT_TEMPLATES = [
  "We've noticed you haven't checked in recently. Please reach out if you need support — we're here to help.",
  "Your recent assessment showed a high burnout risk. Please consider booking a session with a counsellor.",
];

function AlertModal({ student, onClose, onSubmit }) {
  const [message, setMessage] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!message.trim()) {
      setErr('Write a message to send.');
      return;
    }
    setBusy(true);
    try {
      await onSubmit(student, message.trim());
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Failed to send alert.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={`Send alert — ${student.full_name}`} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {err && <div className="alert error">{err}</div>}
        <div className="template-row">
          {ALERT_TEMPLATES.map((t, i) => (
            <button type="button" key={i} className="btn-ghost btn-sm" onClick={() => setMessage(t)}>
              Use template {i + 1}
            </button>
          ))}
        </div>
        <div className="field">
          <label>Message</label>
          <textarea
            rows="4"
            placeholder="Write a message for this student..."
            value={message}
            onChange={(e) => { setMessage(e.target.value); setErr(''); }}
          />
          <span className="hint">Delivered as a notification in their account.</span>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? <span className="spinner" /> : null}
            Send alert
          </button>
        </div>
      </form>
    </Modal>
  );
}

function CounselorFormModal({ counselor, onClose, onSubmit }) {
  const [form, setForm] = useState(counselor ? { ...counselor } : { ...EMPTY_COUNSELOR });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErr('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.full_name || !form.title || !form.specialty || !form.available_days) {
      setErr('All fields are required.');
      return;
    }
    setBusy(true);
    try {
      await onSubmit(counselor, {
        full_name: form.full_name,
        title: form.title,
        specialty: form.specialty,
        available_days: form.available_days,
      });
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Failed to save counsellor.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={counselor ? 'Edit counsellor' : 'Add counsellor'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {err && <div className="alert error">{err}</div>}
        <div className="field">
          <label>Full name</label>
          <input value={form.full_name} onChange={(e) => handleChange('full_name', e.target.value)} placeholder="Dr. Jane Doe" autoFocus />
        </div>
        <div className="field">
          <label>Title</label>
          <input value={form.title} onChange={(e) => handleChange('title', e.target.value)} placeholder="Senior Counselling Psychologist" />
        </div>
        <div className="field">
          <label>Specialty</label>
          <input value={form.specialty} onChange={(e) => handleChange('specialty', e.target.value)} placeholder="Academic stress and burnout recovery" />
        </div>
        <div className="field">
          <label>Available days</label>
          <input value={form.available_days} onChange={(e) => handleChange('available_days', e.target.value)} placeholder="Mon, Wed, Fri" />
        </div>
        <div className="modal-actions">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? <span className="spinner" /> : null}
            {counselor ? 'Save changes' : 'Add counsellor'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
