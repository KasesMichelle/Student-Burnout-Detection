import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { getAssessmentHistory, getNotifications, markNotificationRead } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

function BurnoutBadge({ level }) {
  const map = { Low: 'low', Moderate: 'moderate', High: 'high' };
  return <span className={`badge ${map[level] || 'low'}`}>{level}</span>;
}

export default function Dashboard() {
  const { user }  = useAuth();
  const navigate  = useNavigate();

  const [assessments, setAssessments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    Promise.all([getAssessmentHistory(), getNotifications()])
      .then(([aData, nData]) => {
        setAssessments(aData.assessments || []);
        setNotifications((nData.notifications || []).filter((n) => n.status === 'Unread'));
      })
      .catch(() => setError('Failed to load data. Check your connection.'))
      .finally(() => setLoading(false));
  }, []);

  // Prepare chart data — last 10 assessments, oldest first
  const chartData = [...assessments]
    .slice(0, 10)
    .reverse()
    .map((a, i) => ({
      name:  a.assessment_date ? a.assessment_date.slice(5) : `#${i + 1}`,
      score: parseFloat(a.burnout_score) || 0,
    }));

  const latest = assessments[0];

  async function dismissNotification(id) {
    try {
      await markNotificationRead(id);
      setNotifications((prev) => prev.filter((n) => n.notification_id !== id));
    } catch (_) {}
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <span className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
        <p>Loading your dashboard…</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-hero">
        <div>
          <p className="dashboard-greeting">
            {getGreeting()}, {user?.full_name?.split(' ')[0]}.
          </p>
          <h1 className="dashboard-title">Your Burnout Overview</h1>
        </div>
        <button className="btn-primary" onClick={() => navigate('/assessment')}>
          + New assessment
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}

      {notifications.length > 0 && (
        <div className="dashboard-notifications">
          {notifications.map((n) => (
            <div key={n.notification_id} className="notif-item alert warn">
              <span>{n.message}</span>
              <button
                className="notif-dismiss"
                onClick={() => dismissNotification(n.notification_id)}
                title="Dismiss"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="dashboard-grid">
        {/* Latest score card */}
        <div className="card stat-card">
          <p className="stat-label">Latest score</p>
          {latest ? (
            <>
              <p className="stat-value">{Math.round(latest.burnout_score)}<span className="stat-unit">/100</span></p>
              <BurnoutBadge level={latest.burnout_level} />
              <p className="stat-date">{latest.assessment_date}</p>
            </>
          ) : (
            <p className="stat-empty">No assessments yet. <button onClick={() => navigate('/assessment')} className="inline-link">Take one now</button></p>
          )}
        </div>

        {/* Total assessments */}
        <div className="card stat-card">
          <p className="stat-label">Total check-ins</p>
          <p className="stat-value">{assessments.length}</p>
          <p className="stat-desc">assessments completed</p>
        </div>

        {/* Average score */}
        <div className="card stat-card">
          <p className="stat-label">Average score</p>
          <p className="stat-value">
            {assessments.length
              ? Math.round(assessments.reduce((s, a) => s + parseFloat(a.burnout_score || 0), 0) / assessments.length)
              : '--'}
            {assessments.length ? <span className="stat-unit">/100</span> : null}
          </p>
          <p className="stat-desc">across all check-ins</p>
        </div>
      </div>

      {/* Trend chart */}
      {chartData.length > 1 && (
        <div className="card chart-card">
          <p className="chart-title">Burnout score trend</p>
          <p className="chart-sub">Last {chartData.length} assessments</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-light)' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-light)' }} />
              <Tooltip
                contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }}
                formatter={(v) => [`${v} / 100`, 'Burnout score']}
              />
              <ReferenceLine y={40} stroke="var(--success)" strokeDasharray="4 4" label={{ value: 'Low', fontSize: 10, fill: 'var(--success)' }} />
              <ReferenceLine y={70} stroke="var(--warn)" strokeDasharray="4 4" label={{ value: 'Moderate', fontSize: 10, fill: 'var(--warn)' }} />
              <Line
                type="monotone"
                dataKey="score"
                stroke="var(--accent)"
                strokeWidth={2.5}
                dot={{ fill: 'var(--accent)', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent assessments table */}
      {assessments.length > 0 && (
        <div className="card">
          <p className="section-title">Recent assessments</p>
          <table className="history-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Score</th>
                <th>Level</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {assessments.slice(0, 5).map((a) => (
                <tr key={a.assessment_id}>
                  <td>{a.assessment_date}</td>
                  <td className="score-cell">{Math.round(a.burnout_score)}/100</td>
                  <td><BurnoutBadge level={a.burnout_level} /></td>
                  <td>
                    <button
                      className="inline-link"
                      onClick={() => navigate(`/history/${a.assessment_id}`)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {assessments.length > 5 && (
            <button className="view-all-link" onClick={() => navigate('/history')}>
              View all {assessments.length} assessments →
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
