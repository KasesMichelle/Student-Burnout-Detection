// REPLACES: backend/server.js
//
// FIX: the old server mounted AuthRoutes and AssessmentRoutes,
// which lack JWT protection. The burnout-frontend calls the JWT
// routes in auth.js, assessment.js and notifications.js instead.
// This file mounts the correct set plus the new appointments route.

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");

const authRoutes = require("./routes/auth");
const assessmentRoutes = require("./routes/assessment");
const notificationRoutes = require("./routes/notifications");
const appointmentRoutes = require("./routes/appointments");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Burnout Detection System API is running");
});

app.use("/api/auth", authRoutes);
app.use("/api/assessment", assessmentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/appointments", appointmentRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
