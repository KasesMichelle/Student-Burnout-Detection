const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Database connection
const db = require("./config/db");

// Routes
const authRoutes = require("./routes/AuthRoutes");
const assessmentRoutes = require("./routes/AssessmentRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("Burnout Detection System API is running 🚀");
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/assessment", assessmentRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});