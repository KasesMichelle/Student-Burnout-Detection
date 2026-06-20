const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Database connection
const db = require("./config/db");

<<<<<<< Updated upstream
const authRoutes = require("./routes/auth");
const assessmentRoutes = require("./routes/assessment");
const notificationRoutes = require("./routes/notifications");
=======
// Routes
const authRoutes = require("./routes/AuthRoutes");
const assessmentRoutes = require("./routes/AssessmentRoutes");
>>>>>>> Stashed changes

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("Burnout Detection System API is running 🚀");
});

<<<<<<< Updated upstream
app.use("/api/auth", authRoutes);
app.use("/api/assessment", assessmentRoutes);
app.use("/api/notifications", notificationRoutes);

=======
// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/assessment", assessmentRoutes);

// Start server
>>>>>>> Stashed changes
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
