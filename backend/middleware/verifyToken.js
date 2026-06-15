const jwt = require("jsonwebtoken");
require("dotenv").config();

/**
 * Protects routes that require a logged-in user.
 * Reads "Authorization: Bearer <token>", verifies it,
 * and attaches { user_id, role } to req.user.
 */
function verifyToken(req, res, next) {
  const header = req.headers["authorization"];

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { user_id, role }
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = verifyToken;
