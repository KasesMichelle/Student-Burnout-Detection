import axios from 'axios';

// ──────────────────────────────────────────────
//  Base config
//  Your partner's Node/Express server runs on 5000
//  Change BASE_URL here if the port differs
// ──────────────────────────────────────────────
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every outgoing request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('burnout_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ──────────────────────────────────────────────
//  AUTH  →  users table
//
//  Express routes your partner should create:
//    POST   /api/auth/register
//    POST   /api/auth/login
//    POST   /api/auth/logout
// ──────────────────────────────────────────────

/**
 * POST /api/auth/register
 * Body:    { full_name, email, password }
 * Returns: { message: 'User registered successfully', user_id }
 *
 * Express inserts into `users` table with role='Student' as default.
 */
export const registerUser = (data) =>
  api.post('/auth/register', data).then((r) => r.data);

/**
 * POST /api/auth/login
 * Body:    { email, password }
 * Returns: { token, user: { user_id, full_name, email, role } }
 *
 * Express should:
 *   1. Verify email + password against `users` table
 *   2. Sign a JWT: jwt.sign({ user_id, role }, SECRET, { expiresIn: '8h' })
 *   3. INSERT INTO login_audit (user_id, login_time) VALUES (?, NOW())
 *   4. Return token + user object
 */
export const loginUser = (data) =>
  api.post('/auth/login', data).then((r) => r.data);

/**
 * POST /api/auth/logout
 * Header:  Authorization: Bearer <token>
 * Returns: { message: 'Logged out' }
 *
 * Express should:
 *   UPDATE login_audit SET logout_time = NOW()
 *   WHERE user_id = ? AND logout_time IS NULL
 *   ORDER BY login_time DESC LIMIT 1
 */
export const logoutUser = () =>
  api.post('/auth/logout').then((r) => r.data);

// ──────────────────────────────────────────────
//  ASSESSMENT  →  burnout_assessments + assessment_responses
//
//  Express routes your partner should create:
//    POST   /api/assessment/submit
//    GET    /api/assessment/history
//    GET    /api/assessment/:id
// ──────────────────────────────────────────────

/**
 * POST /api/assessment/submit
 * Header:  Authorization: Bearer <token>
 * Body: {
 *   study_hours,       → assessment_responses.study_hours     DECIMAL(4,1)
 *   sleep_hours,       → assessment_responses.sleep_hours     DECIMAL(4,1)
 *   stress_level,      → assessment_responses.stress_level    INT  (1–10)
 *   workload,          → assessment_responses.workload        INT  (1–10)
 *   motivation_level   → assessment_responses.motivation_level INT  (1–10)
 * }
 *
 * Express should:
 *   1. Calculate burnout_score (weighted formula) and burnout_level
 *   2. INSERT INTO burnout_assessments (user_id, assessment_date, burnout_score, burnout_level)
 *   3. INSERT INTO assessment_responses (assessment_id, study_hours, ...)
 *   4. INSERT INTO recommendations (assessment_id, recommendation_text)
 *   5. INSERT INTO notifications (user_id, message) if level is Moderate or High
 *
 * Returns: {
 *   assessment_id,
 *   burnout_score,
 *   burnout_level,        // 'Low' | 'Moderate' | 'High'
 *   recommendation        // text string from recommendations table
 * }
 */
export const submitAssessment = (data) =>
  api.post('/assessment/submit', data).then((r) => r.data);

/**
 * GET /api/assessment/history
 * Header:  Authorization: Bearer <token>
 * Returns: {
 *   assessments: [
 *     { assessment_id, assessment_date, burnout_score, burnout_level },
 *     ...
 *   ]
 * }
 * Ordered by assessment_date DESC
 */
export const getAssessmentHistory = () =>
  api.get('/assessment/history').then((r) => r.data);

/**
 * GET /api/assessment/:id
 * Header:  Authorization: Bearer <token>
 * Returns: {
 *   assessment:     { assessment_id, assessment_date, burnout_score, burnout_level },
 *   responses:      { study_hours, sleep_hours, stress_level, workload, motivation_level },
 *   recommendation: "text string"
 * }
 */
export const getAssessmentById = (id) =>
  api.get(`/assessment/${id}`).then((r) => r.data);

// ──────────────────────────────────────────────
//  NOTIFICATIONS  →  notifications table
//
//  Express routes:
//    GET    /api/notifications
//    PATCH  /api/notifications/:id/read
// ──────────────────────────────────────────────

/**
 * GET /api/notifications
 * Returns: {
 *   notifications: [
 *     { notification_id, message, status, created_at },
 *     ...
 *   ]
 * }
 * Filtered by user_id from JWT. Ordered by created_at DESC.
 */
export const getNotifications = () =>
  api.get('/notifications').then((r) => r.data);

/**
 * PATCH /api/notifications/:id/read
 * Express: UPDATE notifications SET status='Read' WHERE notification_id = ?
 * Returns: { message: 'Marked as read' }
 */
export const markNotificationRead = (id) =>
  api.patch(`/notifications/${id}/read`).then((r) => r.data);

export default api;
