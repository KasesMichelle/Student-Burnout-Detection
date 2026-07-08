const jwt = require("jsonwebtoken");
const db = require("../config/db");

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const [rows] = await db.query(
      "SELECT user_id, role, status FROM users WHERE user_id = ?",
      [decoded.user_id]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "Account no longer exists" });
    }
    if (rows[0].status === "Inactive") {
      return res.status(403).json({ message: "This account has been deactivated" });
    }

    req.user = { user_id: rows[0].user_id, role: rows[0].role };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = requireAuth;
