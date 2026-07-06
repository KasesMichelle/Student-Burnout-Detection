// REPLACES: burnout-frontend/src/components/ResultCard.js
//
// UPGRADE: shows the new recommendations array as icon cards.
// Each category gets its own inline SVG icon: sleep, breathing,
// workload, motivation, focus, support. Falls back to the single
// recommendation string if the array is missing.

import React from 'react';
import { useNavigate } from 'react-router-dom';
import './ResultCard.css';

const LEVEL_CONFIG = {
  Low:      { color: 'low',      message: 'Your current patterns look healthy. Keep it up.' },
  Moderate: { color: 'moderate', message: 'Some warning signs detected. Act before this worsens.' },
  High:     { color: 'high',     message: 'High burnout risk. Prioritize rest and seek support now.' },
};

const ICONS = {
  sleep: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  ),
  breathing: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="8" opacity="0.45" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2" opacity="0.7" />
    </svg>
  ),
  workload: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M3 13h18" opacity="0.6" />
    </svg>
  ),
  motivation: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2 4.5 12.5H11L9 22l8.5-10.5H13L13 2z" />
    </svg>
  ),
  focus: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" opacity="0.6" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  ),
  support: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.38 8.38 0 0 1-9 8.35 8.5 8.5 0 0 1-3.4-.7L3 21l1.85-4.6A8.38 8.38 0 0 1 3.5 11.5a8.5 8.5 0 0 1 17.5 0z" />
    </svg>
  ),
};

const CATEGORY_LABELS = {
  sleep: 'Sleep',
  breathing: 'Calm down',
  workload: 'Workload',
  motivation: 'Motivation',
  focus: 'Focus',
  support: 'Get support',
};

export default function ResultCard({ result, onRetake, onDashboard }) {
  const navigate = useNavigate();
  const { burnout_score, burnout_level, recommendation, recommendations, assessment_id } = result;

  const level = LEVEL_CONFIG[burnout_level] || LEVEL_CONFIG['Low'];
  const pct   = Math.min(100, Math.round(burnout_score || 0));
  const recs  = Array.isArray(recommendations) && recommendations.length > 0
    ? recommendations
    : recommendation
      ? [{ category: 'motivation', title: 'Recommendation', text: recommendation }]
      : [];

  const hasSupport = recs.some((r) => r.category === 'support');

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
        {burnout_level} Risk
      </div>

      <p className="result-message">{level.message}</p>

      <div className="rec-grid">
        {recs.map((rec, i) => (
          <div key={i} className={`rec-card cat-${rec.category}`}>
            <div className="rec-icon">{ICONS[rec.category] || ICONS.motivation}</div>
            <div className="rec-body">
              <span className="rec-category">{CATEGORY_LABELS[rec.category] || 'Tip'}</span>
              <h4 className="rec-title">{rec.title}</h4>
              <p className="rec-text">{rec.text}</p>
              {rec.category === 'breathing' && (
                <button className="rec-link" onClick={() => navigate('/wellness')}>
                  Open the guided breathing exercise →
                </button>
              )}
              {rec.category === 'support' && (
                <button className="rec-link" onClick={() => navigate('/counsellor')}>
                  Book a counselling session →
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {hasSupport && (
        <div className="result-support-strip">
          <p>You do not have to handle this alone. Sessions with student wellness staff are free and confidential.</p>
          <button className="btn-primary" onClick={() => navigate('/counsellor')}>
            Book an appointment
          </button>
        </div>
      )}

      <div className="result-meta">Assessment ID: #{assessment_id}</div>

      <div className="result-actions">
        <button className="btn-ghost" onClick={onRetake}>Take another</button>
        <button className="btn-primary" onClick={onDashboard}>View dashboard</button>
      </div>
    </div>
  );
}
