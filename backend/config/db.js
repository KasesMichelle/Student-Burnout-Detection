const mysql = require("mysql2");

// Promise-based pool — lets routes use async/await with db.query(...)
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "burnout_system",
  waitForConnections: true,
  connectionLimit: 10,
});

const db = pool.promise();

// Quick connection check on startup
pool.getConnection((err, connection) => {
  if (err) {
    console.log("❌ Database connection failed:", err.message);
  } else {
    console.log("✅ Connected to MySQL database");
    connection.release();
  }
});

module.exports = db;
