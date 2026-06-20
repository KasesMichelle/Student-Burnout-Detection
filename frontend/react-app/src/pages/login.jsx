import { useState } from "react";
import { loginUser } from "../services/api";
import "../styles.css";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await loginUser({ email, password });
      const data = await res.json();
      setMessage(data.message);
      if (res.ok) {
        setSuccess(true);
        localStorage.setItem("user", JSON.stringify(data.user));
        window.location.href = "/dashboard";
      }
    } catch {
      setMessage("Unable to connect to server. Please try again.");
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <h2>Welcome back</h2>
        <p className="subtitle">Sign in to your Burnout Detection account</p>
        <form onSubmit={handleLogin}>
          <div className="field">
            <label>Email address</label>
            <input
              type="email"
              placeholder="you@example.com"
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="primary-btn">Sign in</button>
        </form>
        {message && <p className={`message ${success ? "success" : ""}`}>{message}</p>}
        <p style={{ marginTop: "16px", fontSize: "13px", textAlign: "center", color: "#6b7280" }}>
          Don't have an account?{" "}
          <a href="/register" style={{ color: "#4f46e5", textDecoration: "none", fontWeight: "bold" }}>Sign up</a>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;