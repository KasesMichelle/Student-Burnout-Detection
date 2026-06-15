# BurnoutWatch — Frontend

React.js frontend for the Student Burnout Detection and Management System.
Built by: Grace Wangari Kamau (180880)

---

## Tech stack

- React 18 + React Router v6
- Axios (HTTP calls)
- Recharts (trend chart)
- Context API for auth state (JWT in localStorage)

---

## Folder structure

```
src/
  context/
    AuthContext.js        Global auth state, login/logout
  services/
    api.js                All HTTP calls to the Express backend
  pages/
    Register.js           Student registration
    Login.js              Student login
    Dashboard.js          Overview: score, trend chart, recent history
    Assessment.js         5-question burnout form
    History.js            Full history list + single detail view
    Notifications.js      Notification inbox
  components/
    Navbar.js             Top navigation + logout
    ProtectedRoute.js     Redirects unauthenticated users to /login
    ResultCard.js         Score ring shown after assessment
  index.css               Design tokens + shared classes
  App.js                  Route definitions
```

---

## Running the frontend

```bash
npm install
npm start        # http://localhost:3000
```

The proxy in package.json forwards /api/* to http://localhost:5000 in dev.

---

## Integration guide for the backend partner (Node.js + Express)

All protected routes need: Authorization: Bearer <token>
Decode the JWT in middleware, attach req.user = { user_id, role }

---

### POST /api/auth/register
Body: { full_name, email, password }
- Hash password with bcrypt, INSERT into users, role defaults to 'Student'
Response 201: { message: "User registered successfully", user_id }
Error 409:    { message: "Email already in use" }

---

### POST /api/auth/login
Body: { email, password }
- bcrypt.compare, jwt.sign({ user_id, role }, SECRET, { expiresIn: '8h' })
- INSERT INTO login_audit (user_id, login_time) VALUES (?, NOW())
Response 200: { token, user: { user_id, full_name, email, role } }
Error 401:    { message: "Invalid email or password" }

---

### POST /api/auth/logout  [protected]
- UPDATE login_audit SET logout_time = NOW()
  WHERE user_id = ? AND logout_time IS NULL ORDER BY login_time DESC LIMIT 1
Response 200: { message: "Logged out" }

---

### POST /api/assessment/submit  [protected]
Body: { study_hours, sleep_hours, stress_level, workload, motivation_level }

Run inside a transaction:
1. Calculate burnout_score (0-100). Suggested formula:
     base = (stress_level * 4) + (workload * 3) + ((10 - motivation_level) * 2)
     sleep_penalty = sleep_hours < 6 ? (6 - sleep_hours) * 8 : 0
     study_penalty = study_hours > 8 ? (study_hours - 8) * 3 : 0
     score = MIN(100, base + sleep_penalty + study_penalty)
   burnout_level: score < 40 = Low, < 70 = Moderate, >= 70 = High
2. INSERT INTO burnout_assessments (user_id, assessment_date, burnout_score, burnout_level)
3. INSERT INTO assessment_responses (assessment_id, study_hours, sleep_hours, stress_level, workload, motivation_level)
4. INSERT INTO recommendations (assessment_id, recommendation_text)
5. If Moderate or High: INSERT INTO notifications (user_id, message)

Response 201: { assessment_id, burnout_score, burnout_level, recommendation }

---

### GET /api/assessment/history  [protected]
- SELECT assessment_id, assessment_date, burnout_score, burnout_level
  FROM burnout_assessments WHERE user_id = ? ORDER BY assessment_date DESC
Response 200: { assessments: [ { assessment_id, assessment_date, burnout_score, burnout_level } ] }

---

### GET /api/assessment/:id  [protected]
- JOIN burnout_assessments + assessment_responses + recommendations
- Only return if user_id matches req.user.user_id
Response 200:
{
  assessment: { assessment_id, assessment_date, burnout_score, burnout_level },
  responses:  { study_hours, sleep_hours, stress_level, workload, motivation_level },
  recommendation: "text"
}
Error 404: { message: "Assessment not found" }

---

### GET /api/notifications  [protected]
- SELECT notification_id, message, status, created_at
  FROM notifications WHERE user_id = ? ORDER BY created_at DESC
Response 200: { notifications: [ { notification_id, message, status, created_at } ] }

---

### PATCH /api/notifications/:id/read  [protected]
- UPDATE notifications SET status='Read' WHERE notification_id = ? AND user_id = ?
Response 200: { message: "Marked as read" }

---

## CORS (add before all routes in Express)

```js
const cors = require('cors');
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
```

## Backend .env

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=burnout_system
JWT_SECRET=a_long_random_string_here
```
