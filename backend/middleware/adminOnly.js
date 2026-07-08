// NEW FILE: backend/middleware/adminOnly.js
//
// Runs after requireAuth. Blocks anyone whose role is not Admin.

function adminOnly(req, res, next) {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

module.exports = adminOnly;
