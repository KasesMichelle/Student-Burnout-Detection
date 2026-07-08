// REPLACES: burnout-frontend/src/services/api.js
// ADDED: counselor and appointment endpoints at the bottom.

import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('burnout_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is rejected (deleted/deactivated account, expired
// session), clear local state and bounce to login instead of leaving
// the app stuck on failed requests.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('burnout_token');
      localStorage.removeItem('burnout_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

// ---------- AUTH ----------
export const registerUser = (data) =>
  api.post('/auth/register', data).then((r) => r.data);

export const loginUser = (data) =>
  api.post('/auth/login', data).then((r) => r.data);

export const logoutUser = () =>
  api.post('/auth/logout').then((r) => r.data);

// ---------- ASSESSMENT ----------
export const submitAssessment = (data) =>
  api.post('/assessment/submit', data).then((r) => r.data);

export const getAssessmentHistory = () =>
  api.get('/assessment/history').then((r) => r.data);

export const getAssessmentById = (id) =>
  api.get(`/assessment/${id}`).then((r) => r.data);

// ---------- NOTIFICATIONS ----------
export const getNotifications = () =>
  api.get('/notifications').then((r) => r.data);

export const markNotificationRead = (id) =>
  api.patch(`/notifications/${id}/read`).then((r) => r.data);

// ---------- COUNSELLOR APPOINTMENTS (NEW) ----------

// GET /api/appointments/counselors
// Returns: { counselors: [{ counselor_id, full_name, title, specialty, available_days }] }
export const getCounselors = () =>
  api.get('/appointments/counselors').then((r) => r.data);

// POST /api/appointments/book
// Body: { counselor_id, appointment_date, time_slot, reason }
export const bookAppointment = (data) =>
  api.post('/appointments/book', data).then((r) => r.data);

// GET /api/appointments/mine
// Returns: { appointments: [...] }
export const getMyAppointments = () =>
  api.get('/appointments/mine').then((r) => r.data);

// PATCH /api/appointments/:id/cancel
export const cancelAppointment = (id) =>
  api.patch(`/appointments/${id}/cancel`).then((r) => r.data);

// ---------- ACCOUNT (SELF-SERVICE) ----------

// PATCH /api/account/deactivate
export const deactivateAccount = () =>
  api.patch('/account/deactivate').then((r) => r.data);

// DELETE /api/account
export const deleteAccount = () =>
  api.delete('/account').then((r) => r.data);

// ---------- ADMIN: STUDENT MANAGEMENT ----------

export const adminGetStudents = () =>
  api.get('/admin/students').then((r) => r.data);

export const adminGetAppointments = () =>
  api.get('/admin/appointments').then((r) => r.data);

export const adminUpdateAppointmentStatus = (id, status) =>
  api.patch(`/admin/appointments/${id}/status`, { status }).then((r) => r.data);

// PATCH /api/admin/students/:id/status  Body: { status: 'Active' | 'Inactive' }
export const adminSetStudentStatus = (id, status) =>
  api.patch(`/admin/students/${id}/status`, { status }).then((r) => r.data);

// PATCH /api/admin/students/:id/password  Body: { password }
export const adminResetStudentPassword = (id, password) =>
  api.patch(`/admin/students/${id}/password`, { password }).then((r) => r.data);

// DELETE /api/admin/students/:id
export const adminDeleteStudent = (id) =>
  api.delete(`/admin/students/${id}`).then((r) => r.data);

// POST /api/admin/students/:id/alert  Body: { message }
export const adminSendAlert = (id, message) =>
  api.post(`/admin/students/${id}/alert`, { message }).then((r) => r.data);

// ---------- ADMIN: COUNSELLOR MANAGEMENT ----------

export const adminGetCounselors = () =>
  api.get('/admin/counselors').then((r) => r.data);

export const adminAddCounselor = (data) =>
  api.post('/admin/counselors', data).then((r) => r.data);

export const adminUpdateCounselor = (id, data) =>
  api.put(`/admin/counselors/${id}`, data).then((r) => r.data);

export const adminDeleteCounselor = (id) =>
  api.delete(`/admin/counselors/${id}`).then((r) => r.data);

export default api;
