import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import BurnoutGraph from "../components/BurnoutGraph";
import { getAssessmentHistory } from "../services/api";
import "../styles.css";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      window.location.href = "/";
      return;
    }
    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);

    // Fetch real history from backend
    getAssessmentHistory(parsedUser.user_id)
      .then((res) => res.json())
      .then((data) => {
        setHistory(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const latestScore = history.length > 0 ? history[history.length - 1].score : "--";
  const latestLevel = history.length > 0 ? history[history.length - 1].level : "--";

  return (
    <>
      <Navbar />
      <div className="page-content">
        {user ? (
          <>
            <div className="welcome-bar">
              <div>
                <h2>Welcome back, {user.full_name}</h2>
                <p>Here is your burnout summary</p>
              </div>
              <button
                className="primary-btn"
                style={{ width: "auto", padding: "10px 20px" }}
                onClick={() => window.location.href = "/assessment"}
              >
                Start Assessment
              </button>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Latest Score</div>
                <div className={`stat-value ${latestLevel.toLowerCase()}`}>{latestScore}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Risk Level</div>
                <div className={`stat-value ${latestLevel.toLowerCase()}`}>{latestLevel}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Assessments Done</div>
                <div className="stat-value">{history.length}</div>
              </div>
            </div>

            <div className="bottom-grid">
              <div className="card">
                <h3>Burnout Trend</h3>
                {loading ? (
                  <p style={{ fontSize: "13px", color: "#6b7280" }}>Loading chart...</p>
                ) : history.length > 0 ? (
                  <BurnoutGraph history={history} />
                ) : (
                  <p style={{ fontSize: "13px", color: "#6b7280" }}>No assessments yet.</p>
                )}
              </div>
              <div className="card">
                <h3>Assessment History</h3>
                {loading ? (
                  <p style={{ fontSize: "13px", color: "#6b7280" }}>Loading...</p>
                ) : history.length > 0 ? (
                  history.map((item, index) => (
                    <div className="history-item" key={index}>
                      <span>Test {index + 1}</span>
                      <span>Score: {item.score}</span>
                      <span className={`badge ${item.level.toLowerCase()}`}>{item.level}</span>
                    </div>
                  ))
                ) : (
                  <p style={{ fontSize: "13px", color: "#6b7280" }}>No assessments yet. Take your first one!</p>
                )}
              </div>
            </div>
          </>
        ) : (
          <p>Loading...</p>
        )}
      </div>
    </>
  );
}

export default Dashboard;