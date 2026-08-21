# 🧠 Student Burnout Detection System

> A full-stack web application designed to help students assess their burnout risk, monitor changes over time, and access personalized recommendations and support resources.

[![React](https://img.shields.io/badge/Frontend-React-61DAFB?logo=react\&logoColor=white)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js\&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/API-Express.js-000000?logo=express\&logoColor=white)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1?logo=mysql\&logoColor=white)](https://www.mysql.com/)
[![JavaScript](https://img.shields.io/badge/Language-JavaScript-F7DF1E?logo=javascript\&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

---

## 📌 Overview

Student burnout can develop gradually as a result of academic workload, stress, insufficient sleep, and reduced motivation. This project provides a digital platform that allows students to complete burnout assessments and receive an indication of their current burnout level.

The system combines a **React frontend**, **Node.js/Express backend**, and **MySQL database** to provide an end-to-end application for assessment, tracking, recommendations, and student support.

The application classifies assessment results into three levels:

* 🟢 **Low**
* 🟡 **Moderate**
* 🔴 **High**

> **Note:** This project is an educational software system and is not intended to provide a clinical diagnosis or replace professional mental-health assessment.

---

## 🎯 Objectives

The system was developed to:

* Provide students with a convenient way to assess burnout-related factors.
* Track burnout assessment results over time.
* Identify factors associated with increased burnout risk.
* Provide personalized recommendations based on assessment results.
* Notify students when additional attention may be appropriate.
* Connect students with available counselors through appointment scheduling.
* Provide administrative functionality for managing system information and reports.

---

## ✨ Key Features

### 👤 Student Features

* Student registration and login
* Secure authentication using JWT
* Burnout assessment questionnaire
* Burnout score and risk-level classification
* Assessment history
* Burnout trend visualization
* Personalized recommendations
* Notifications
* Counselor information
* Counselor appointment booking

### 🔐 Authentication & Security

* Password hashing with `bcryptjs`
* JWT-based authentication
* Protected API routes
* Role-based access control
* Environment variables for sensitive configuration
* Login activity auditing

### 🧑🏽‍💼 Administration

The system includes database and backend structures supporting administrative functionality such as:

* User management
* Reports
* Counselor management
* Assessment data
* Notifications
* System monitoring

---

## 🧮 Burnout Assessment

The assessment considers several factors related to student wellbeing:

| Factor         | Description                   |
| -------------- | ----------------------------- |
| 😴 Sleep       | Average hours of sleep        |
| 📚 Study Hours | Daily study/workload duration |
| 😰 Stress      | Perceived daily stress        |
| 📖 Workload    | Perceived academic workload   |
| 💪 Motivation  | Current motivation level      |

The system uses these inputs to calculate a burnout score and categorize the result as **Low, Moderate, or High**.

---

## 🏗️ System Architecture

```text
┌─────────────────────────────┐
│       React Frontend        │
│                             │
│  Login • Assessment         │
│  Dashboard • History        │
│  Notifications • Booking   │
└──────────────┬──────────────┘
               │
               │ HTTP / REST API
               ▼
┌─────────────────────────────┐
│     Node.js + Express       │
│                             │
│ Authentication              │
│ Assessment Processing       │
│ Recommendations             │
│ Notifications               │
│ Appointments                │
│ Protected Routes             │
└──────────────┬──────────────┘
               │
               │ MySQL
               ▼
┌─────────────────────────────┐
│        MySQL Database       │
│                             │
│ Users                       │
│ Assessments                 │
│ Responses                   │
│ Recommendations             │
│ Notifications               │
│ Counselors                  │
│ Appointments                │
│ Reports                     │
│ Login Audit                 │
└─────────────────────────────┘
```

---

## 🛠️ Technology Stack

### Frontend

* React
* React Router
* Axios
* Recharts
* Context API
* CSS

### Backend

* Node.js
* Express.js
* JSON Web Tokens (JWT)
* bcryptjs
* CORS
* dotenv

### Database

* MySQL
* SQL

### Development Tools

* Git
* GitHub
* Visual Studio Code
* Postman

---

## 📂 Project Structure

```text
Student-Burnout-Detection/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── burnout-frontend/
│   ├── public/
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── database/
│   ├── burnout_system_full.sql
│   ├── upgrade_v2.sql
│   └── upgrade_v3.sql
│
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

* [Node.js](https://nodejs.org/)
* MySQL
* Git
* A code editor such as VS Code

---

### 1. Clone the Repository

```bash
git clone https://github.com/KasesMichelle/Student-Burnout-Detection.git
cd Student-Burnout-Detection
```

---

### 2. Set Up the Database

Create the MySQL database using the SQL script provided in:

```text
database/burnout_system_full.sql
```

You can import it using MySQL:

```bash
mysql -u root -p < database/burnout_system_full.sql
```

Then verify that the `burnout_system` database has been created.

---

### 3. Configure the Backend

Navigate to the backend:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=burnout_system
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm start
```

The API will run on:

```text
http://localhost:5000
```

---

### 4. Start the Frontend

Open another terminal:

```bash
cd burnout-frontend
npm install
npm start
```

The React application will be available at:

```text
http://localhost:3000
```

---

## 🔑 Authentication Flow

The application uses JWT-based authentication.

```text
User
 │
 ▼
Login / Register
 │
 ▼
Express Authentication API
 │
 ├── Password verification
 │
 └── JWT generation
 │
 ▼
Authenticated Session
 │
 ▼
Protected API Routes
```

Passwords are hashed before storage using `bcryptjs`, while authenticated requests use JWT tokens.

---

## 🔄 Assessment Flow

```text
Student
   │
   ▼
Complete Assessment
   │
   ▼
Submit Responses
   │
   ▼
Backend Calculates Score
   │
   ▼
Burnout Level
   │
 ┌─┴───────────────┐
 ▼                 ▼
Low          Moderate / High
 │                 │
 ▼                 ▼
Recommendation   Recommendation
                   +
              Notification
                   │
                   ▼
            Support Resources
```

---

## 📊 Database Design

The database is structured around the major entities involved in the application.

Key tables include:

* `users`
* `burnout_assessments`
* `assessment_responses`
* `recommendations`
* `notifications`
* `reports`
* `login_audit`
* `questions`
* `counselors`
* `appointments`

Foreign-key relationships are used to connect students with their assessments, responses, recommendations, notifications, and counselor appointments.

---

## 🔌 API Functionality

The backend provides REST API endpoints for major application operations, including:

### Authentication

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
```

### Assessments

```text
POST /api/assessment/submit
GET  /api/assessment/history
GET  /api/assessment/:id
```

### Notifications

```text
GET   /api/notifications
PATCH /api/notifications/:id/read
```

All protected endpoints require authentication.

---

## 🔒 Security Considerations

The application implements several security measures:

* Password hashing with bcrypt
* JWT authentication
* Protected backend routes
* Role-based authorization
* Environment-based configuration
* Database foreign-key constraints
* User-specific access checks for assessment records

Sensitive configuration such as database credentials and JWT secrets should be stored in environment variables and **never committed to GitHub**.

---

## 📈 Future Improvements

Potential future improvements include:

* 🤖 Machine-learning-based burnout prediction
* 📱 Progressive Web App / mobile support
* 📊 More advanced analytics and dashboards
* 📧 Email notifications
* 🔔 Real-time notifications
* 🧠 More comprehensive assessment models
* 📅 Improved counselor scheduling
* 🧪 Automated unit and integration testing
* 🚀 Cloud deployment and CI/CD
* ♿ Improved accessibility

---

## ⚠️ Disclaimer

This system is an **academic/software engineering project** intended to demonstrate the design and development of a student wellbeing support application.

Burnout scores produced by the system should not be interpreted as a medical or psychological diagnosis. Users experiencing significant distress should seek support from an appropriately qualified professional.

---

## 👩🏽‍💻 Author

**Kases Michelle**

Computer Science Student | Software Engineering

GitHub: [@KasesMichelle](https://github.com/KasesMichelle)

---

## ⭐ Support

If you find this project interesting, consider giving the repository a ⭐ on GitHub.

Built with ❤️ using React, Node.js, Express, and MySQL.
