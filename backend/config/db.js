// REPLACES: backend/config/db.js
//
// FIX: routes/auth.js, routes/assessment.js and routes/notifications.js
// use "await db.query(...)". The old file exported a callback pool,
// which breaks await. This exports the promise pool.

const mysql = require("mysql2");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "burnout_system",
  waitForConnections: true,
  connectionLimit: 10,
});

pool.getConnection((err, connection) => {
  if (err) {
    console.log("Database connection failed:", err.message);
  } else {
    console.log("Connected to MySQL database");
    connection.release();
  }
});

module.exports = pool.promise();
