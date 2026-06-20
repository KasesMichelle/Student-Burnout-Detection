import { useState } from "react";
import { registerUser } from "../services/api";
import "../styles.css";

function RegisterPage() {
  const [form, setForm] = useState({ full_name: "", email: "", password: "", confirmPassword: "" });
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }
    try {
      const res = await registerUser({ full_name: form.full_name, email: form.email, password: form.password });
      const data = await res.json();
      setMessage(data.message);
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => window.location.href = "/", 1500);
      }
    } catch {
      setMessage("Unable to connect to server. Please try again.");
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <h2>Create account</h2>
        <p className="subtitle">Sign up for Burnout Detection</p>
        <form onSubmit={handleRegister}>
          <div className="field">
            <label>Full Name</label>
            <input name="full_name" type="text" placeholder="e.g. Kases Michelle" onChange={handleChange} required />
          </div>
          <div className="field">
            <label>Email address</label>
            <input name="email" type="email" placeholder="you@example.com" onChange={handleChange} required />
          </div>
          <div className="field">
            <label>Password</label>
            <input name="password" type="password" placeholder="••••••••" onChange={handleChange} required />
          </div>
          <div className="field">
            <label>Confirm Password</label>
            <input name="confirmPassword" type="password" placeholder="••••••••" onChange={handleChange} required />
          </div>
          <button type="submit" className="primary-btn">Create account</button>
        </form>
        {message && <p className={`message ${success ? "success" : ""}`}>{message}</p>}
        <p style={{ marginTop: "16px", fontSize: "13px", textAlign: "center", color: "#6b7280" }}>
          Already have an account?{" "}
          <a href="/" style={{ color: "#4f46e5", textDecoration: "none", fontWeight: "bold" }}>Sign in</a>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;