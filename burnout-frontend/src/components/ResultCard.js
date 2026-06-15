import React from 'react';
import './ResultCard.css';

const LEVEL_CONFIG = {
  Low:      { color: 'low',      icon: '✓', message: 'Your current patterns look healthy. Keep it up.' },
  Moderate: { color: 'moderate', icon: '!', message: 'Some warning signs detected. Take action before this worsens.' },
  High:     { color: 'high',     icon: '⚠', message: 'High burnout risk. Prioritize rest and seek support now.' },
};

export default function ResultCard({ result, onRetake, onDashboard }) {
  const { burnout_score, burnout_level, recommendation, assessment_id } = result;

  const level  = LEVEL_CONFIG[burnout_level] || LEVEL_CONFIG['Low'];
  const pct    = Math.min(100, Math.round(burnout_score || 0));

  return (
    <div className="result-page">
      <div className="result-eyebrow">Assessment complete</div>

      <div className={`result-score-ring ${level.color}`}>
        <svg viewBox="0 0 120 120" className="ring-svg">
          <circle cx="60" cy="60" r="50" className="ring-bg" />
          <circle
            cx="60" cy="60" r="50"
            className="ring-fill"
            strokeDasharray={`${(pct / 100) * 314} 314`}
            strokeDashoffset="0"
            transform="rotate(-90 60 60)"
          />
        </svg>
        <div className="ring-inner">
          <span className="ring-number">{pct}</span>
          <span className="ring-label">/ 100</span>
        </div>
      </div>

      <div className={`badge ${level.color} result-badge`}>
        {level.icon} {burnout_level} Risk
      </div>

      <p className="result-message">{level.message}</p>

      <div className="result-rec card">
        <p className="result-rec-label">Recommendation</p>
        <p className="result-rec-text">{recommendation}</p>
      </div>

      <div className="result-meta">Assessment ID: #{assessment_id}</div>

      <div className="result-actions">
        <button className="btn-ghost" onClick={onRetake}>Take another</button>
        <button className="btn-primary" onClick={onDashboard}>View dashboard</button>
      </div>
    </div>
  );
}
