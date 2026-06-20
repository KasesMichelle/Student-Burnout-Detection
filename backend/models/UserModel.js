const db = require("../config/db");

const User = {
  create: (data, callback) => {
    const sql = "INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)";
    db.query(sql, [data.full_name, data.email, data.password], callback);
  },

  findByEmail: (email, callback) => {
    const sql = "SELECT * FROM users WHERE email = ?";
    db.query(sql, [email], callback);
  },

  findById: (id, callback) => {
    const sql = "SELECT * FROM users WHERE user_id = ?";
    db.query(sql, [id], callback);
  }
};

module.exports = User;