import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getAssessmentHistory, getAssessmentById } from '../services/api';
import './History.css';

function BurnoutBadge({ level }) {
  const map = { Low: 'low', Moderate: 'moderate', High: 'high' };
  return <span className={`badge ${map[level] || 'low'}`}>{level}</span>;
}

// ── Full list ──────────────────────────────────
export function HistoryList() {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    getAssessmentHistory()
      .then((d) => setAssessments(d.assessments || []))
      .catch(() => setError('Could not load history.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="history-page"><span className="spinner" /></div>;

  return (
    <div className="history-page">
      <div className="history-header">
        <h1>Assessment history</h1>
        <button className="btn-primary" onClick={() => navigate('/assessment')}>
          + New assessment
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}

      {assessments.length === 0 ? (
        <div className="card history-empty">
          <p>No assessments yet.</p>
          <button className="btn-primary" onClick={() => navigate('/assessment')}>
            Take your first assessment
          </button>
        </div>
      ) : (
        <div className="history-list">
          {assessments.map((a) => (
            <div
              key={a.assessment_id}
              className="card history-row"
              onClick={() => navigate(`/history/${a.assessment_id}`)}
            >
              <div className="history-row-date">{a.assessment_date}</div>
              <div className="history-row-score">{Math.round(a.burnout_score)}<span>/100</span></div>
              <BurnoutBadge level={a.burnout_level} />
              <span className="history-row-arrow">→</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Single detail view ─────────────────────────
export function HistoryDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const [data, setData]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    getAssessmentById(id)
      .then(setData)
      .catch(() => setError('Could not load this assessment.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="history-page"><span className="spinner" /></div>;
  if (error)   return <div className="history-page"><div className="alert error">{error}</div></div>;
  if (!data)   return null;

  const { assessment, responses, recommendation } = data;

  const fields = [
    { label: 'Study hours',       value: responses?.study_hours,       unit: 'hrs' },
    { label: 'Sleep hours',       value: responses?.sleep_hours,       unit: 'hrs' },
    { label: 'Stress level',      value: `${responses?.stress_level} / 10` },
    { label: 'Academic workload', value: `${responses?.workload} / 10` },
    { label: 'Motivation level',  value: `${responses?.motivation_level} / 10` },
  ];

  return (
    <div className="history-page">
      <button className="back-btn" onClick={() => navigate('/history')}>← Back to history</button>

      <div className="detail-header">
        <div>
          <p className="detail-date">{assessment.assessment_date}</p>
          <h1>Assessment #{assessment.assessment_id}</h1>
        </div>
        <div className="detail-score-block">
          <span className="detail-score">{Math.round(assessment.burnout_score)}</span>
          <span className="detail-score-label">/ 100</span>
          <BurnoutBadge level={assessment.burnout_level} />
        </div>
      </div>

      <div className="card detail-responses">
        <p className="section-label">Your responses</p>
        <div className="response-grid">
          {fields.map((f) => (
            <div key={f.label} className="response-item">
              <p className="response-label">{f.label}</p>
              <p className="response-value">{f.value}{f.unit ? ` ${f.unit}` : ''}</p>
            </div>
          ))}
        </div>
      </div>

      {recommendation && (
        <div className="card detail-rec">
          <p className="section-label">Recommendation</p>
          <p className="detail-rec-text">{recommendation}</p>
        </div>
      )}
    </div>
  );
}
