import { useState } from "react";
import { submitAssessment } from "../services/api";
import Navbar from "../components/Navbar";
import "../styles.css";

function Assessment() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [form, setForm] = useState({
    study_hours: "", sleep_hours: "", stress_level: "", workload: "", motivation_level: ""
  });
  const [result, setResult] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await submitAssessment({ user_id: user.user_id, ...form });
    const data = await res.json();
    setResult(data);
  };

  return (
    <>
      <Navbar />
      <div className="assess-wrap">
        <div className="assess-card">
          <h2>Burnout Assessment</h2>
          <p className="subtitle">Answer honestly for the most accurate results</p>
          <form onSubmit={handleSubmit}>
            <div className="two-col">
              <div className="assess-field">
                <label>Study Hours</label>
                <input name="study_hours" placeholder="e.g. 8" onChange={handleChange} required />
                <div className="hint">Hours per day</div>
              </div>
              <div className="assess-field">
                <label>Sleep Hours</label>
                <input name="sleep_hours" placeholder="e.g. 6" onChange={handleChange} required />
                <div className="hint">Hours per night</div>
              </div>
            </div>
            <div className="two-col">
              <div className="assess-field">
                <label>Stress Level</label>
                <input name="stress_level" placeholder="1 – 10" onChange={handleChange} required />
                <div className="hint">1 = very low, 10 = extreme</div>
              </div>
              <div className="assess-field">
                <label>Workload</label>
                <input name="workload" placeholder="1 – 10" onChange={handleChange} required />
                <div className="hint">1 = light, 10 = overwhelming</div>
              </div>
            </div>
            <div className="assess-field">
              <label>Motivation Level</label>
              <input name="motivation_level" placeholder="1 – 10" onChange={handleChange} required />
              <div className="hint">1 = none, 10 = very motivated</div>
            </div>
            <button type="submit" className="primary-btn">Submit Assessment</button>
          </form>

          {result && (
            <div className="result-box">
              <h3>Your Result</h3>
              <p><b>Score:</b> {result.score}</p>
              <p><b>Level:</b> {result.level}</p>
              {result.level === "High" && <p className="alert danger">High risk detected. Consider reducing your workload and getting more rest.</p>}
              {result.level === "Moderate" && <p className="alert warning">Moderate stress detected. Take regular breaks and maintain balance.</p>}
              {result.level === "Low" && <p className="alert success">You are doing well. Keep maintaining a healthy balance!</p>}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Assessment;