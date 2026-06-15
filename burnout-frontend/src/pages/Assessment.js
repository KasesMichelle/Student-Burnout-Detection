import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { submitAssessment } from '../services/api';
import ResultCard from '../components/ResultCard';
import './Assessment.css';

// These 5 questions map to the 5 columns in assessment_responses
const QUESTIONS = [
  {
    field:       'study_hours',
    label:       'Daily study hours',
    description: 'How many hours did you study or work on coursework today?',
    type:        'number',
    min: 0, max: 20, step: 0.5,
    placeholder: 'e.g. 6',
    unit:        'hrs',
  },
  {
    field:       'sleep_hours',
    label:       'Sleep last night',
    description: 'How many hours did you sleep last night?',
    type:        'number',
    min: 0, max: 14, step: 0.5,
    placeholder: 'e.g. 7',
    unit:        'hrs',
  },
  {
    field:       'stress_level',
    label:       'Stress level',
    description: 'How stressed do you feel right now?',
    type:        'range',
    min: 1, max: 10,
    low: 'Very calm', high: 'Extremely stressed',
  },
  {
    field:       'workload',
    label:       'Academic workload',
    description: 'How heavy is your current academic workload?',
    type:        'range',
    min: 1, max: 10,
    low: 'Very light', high: 'Overwhelming',
  },
  {
    field:       'motivation_level',
    label:       'Motivation level',
    description: 'How motivated do you feel about your studies today?',
    type:        'range',
    min: 1, max: 10,
    low: 'Not at all', high: 'Highly motivated',
  },
];

const EMPTY = {
  study_hours:      '',
  sleep_hours:      '',
  stress_level:     5,
  workload:         5,
  motivation_level: 5,
};

export default function Assessment() {
  const navigate = useNavigate();

  const [form, setForm]     = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [result, setResult] = useState(null); // holds response after submit

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
    setApiError('');
  }

  function validate() {
    const errs = {};
    if (form.study_hours === '' || isNaN(form.study_hours)) {
      errs.study_hours = 'Enter your study hours.';
    } else if (form.study_hours < 0 || form.study_hours > 20) {
      errs.study_hours = 'Enter a value between 0 and 20.';
    }
    if (form.sleep_hours === '' || isNaN(form.sleep_hours)) {
      errs.sleep_hours = 'Enter your sleep hours.';
    } else if (form.sleep_hours < 0 || form.sleep_hours > 14) {
      errs.sleep_hours = 'Enter a value between 0 and 14.';
    }
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const payload = {
        study_hours:      parseFloat(form.study_hours),
        sleep_hours:      parseFloat(form.sleep_hours),
        stress_level:     parseInt(form.stress_level),
        workload:         parseInt(form.workload),
        motivation_level: parseInt(form.motivation_level),
      };
      const data = await submitAssessment(payload);
      // data = { assessment_id, burnout_score, burnout_level, recommendation }
      setResult(data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setApiError(err.response?.data?.message || 'Submission failed. Try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setForm(EMPTY);
    setResult(null);
    setErrors({});
    setApiError('');
  }

  if (result) {
    return (
      <div className="assessment-page">
        <ResultCard result={result} onRetake={handleReset} onDashboard={() => navigate('/dashboard')} />
      </div>
    );
  }

  return (
    <div className="assessment-page">
      <div className="assessment-header">
        <p className="assessment-eyebrow">Daily check-in</p>
        <h1>Burnout Assessment</h1>
        <p className="assessment-sub">Answer 5 quick questions. Takes under 2 minutes.</p>
      </div>

      {apiError && <div className="alert error">{apiError}</div>}

      <form onSubmit={handleSubmit} noValidate className="assessment-form">
        {QUESTIONS.map((q, idx) => (
          <div key={q.field} className="qa-card card">
            <div className="qa-meta">
              <span className="qa-num">{String(idx + 1).padStart(2, '0')}</span>
              <div>
                <p className="qa-label">{q.label}</p>
                <p className="qa-desc">{q.description}</p>
              </div>
            </div>

            {q.type === 'number' && (
              <div className="qa-input-row">
                <input
                  type="number"
                  min={q.min}
                  max={q.max}
                  step={q.step}
                  placeholder={q.placeholder}
                  value={form[q.field]}
                  onChange={(e) => handleChange(q.field, e.target.value)}
                  className={`qa-number-input ${errors[q.field] ? 'input-error' : ''}`}
                />
                <span className="qa-unit">{q.unit}</span>
              </div>
            )}

            {q.type === 'range' && (
              <div className="qa-range-wrap">
                <div className="qa-range-labels">
                  <span>{q.low}</span>
                  <span className="qa-range-value">{form[q.field]} / 10</span>
                  <span>{q.high}</span>
                </div>
                <input
                  type="range"
                  min={q.min}
                  max={q.max}
                  value={form[q.field]}
                  onChange={(e) => handleChange(q.field, e.target.value)}
                />
                <div className="qa-range-ticks">
                  {Array.from({ length: 10 }, (_, i) => (
                    <span key={i + 1} className={parseInt(form[q.field]) === i + 1 ? 'tick active' : 'tick'}>{i + 1}</span>
                  ))}
                </div>
              </div>
            )}

            {errors[q.field] && (
              <p className="error-text" style={{ marginTop: 8 }}>{errors[q.field]}</p>
            )}
          </div>
        ))}

        <div className="assessment-actions">
          <button
            type="button"
            className="btn-ghost"
            onClick={() => navigate('/dashboard')}
          >
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <span className="spinner" /> : null}
            {loading ? 'Calculating…' : 'Submit assessment'}
          </button>
        </div>
      </form>
    </div>
  );
}
