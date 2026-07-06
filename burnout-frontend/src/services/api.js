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

export default api;
