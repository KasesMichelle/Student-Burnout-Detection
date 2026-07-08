const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");

const authRoutes = require("./routes/auth");
const assessmentRoutes = require("./routes/assessment");
const notificationRoutes = require("./routes/notifications");
const appointmentRoutes = require("./routes/appointments");
const adminRoutes = require("./routes/admin");
const accountRoutes = require("./routes/account");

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
app.use("/api/admin", adminRoutes);
app.use("/api/account", accountRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
