// NEW FILE: burnout-frontend/src/pages/Wellness.js
//
// Interactive wellness toolkit:
// 1. Guided box breathing with an animated circle and phase timer
// 2. Technique cards for sleep, focus, movement and grounding

import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import './Wellness.css';

const PHASES = [
  { name: 'Breathe in',  seconds: 4, scale: 1.35 },
  { name: 'Hold',        seconds: 4, scale: 1.35 },
  { name: 'Breathe out', seconds: 4, scale: 0.85 },
  { name: 'Hold',        seconds: 4, scale: 0.85 },
];

function BreathingCircle() {
  const [running, setRunning]   = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [count, setCount]       = useState(PHASES[0].seconds);
  const [cycles, setCycles]     = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!running) return;

    timerRef.current = setInterval(() => {
      setCount((c) => {
        if (c > 1) return c - 1;
        setPhaseIdx((p) => {
          const next = (p + 1) % PHASES.length;
          if (next === 0) setCycles((cy) => cy + 1);
          return next;
        });
        return PHASES[(phaseIdx + 1) % PHASES.length].seconds;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [running, phaseIdx]);

  function toggle() {
    if (running) {
      setRunning(false);
      setPhaseIdx(0);
      setCount(PHASES[0].seconds);
    } else {
      setCycles(0);
      setRunning(true);
    }
  }

  const phase = PHASES[phaseIdx];

  return (
    <div className="breath-widget card">
      <div className="breath-header">
        <h3>Box breathing</h3>
        <p>Four counts in, hold, out, hold. Five rounds lower your heart rate and quiet racing thoughts. Used by athletes and clinicians for acute stress.</p>
      </div>

      <div className="breath-stage">
        <div
          className={`breath-circle ${running ? 'active' : ''}`}
          style={{
            transform: `scale(${running ? phase.scale : 1})`,
            transitionDuration: running ? `${phase.seconds}s` : '0.4s',
          }}
        >
          <div className="breath-inner">
            {running ? (
              <>
                <span className="breath-phase">{phase.name}</span>
                <span className="breath-count">{count}</span>
              </>
            ) : (
              <span className="breath-phase">Ready</span>
            )}
          </div>
        </div>
      </div>

      <div className="breath-controls">
        <button className="btn-primary" onClick={toggle}>
          {running ? 'Stop' : 'Start breathing'}
        </button>
        {cycles > 0 && <span className="breath-cycles">{cycles} round{cycles > 1 ? 's' : ''} completed</span>}
      </div>
    </div>
  );
}

const TECHNIQUES = [
  {
    icon: '🌙',
    title: 'Sleep hygiene reset',
    steps: [
      'Fix one wake-up time, every day, including weekends.',
      'No screens for the final 45 minutes. Blue light delays melatonin.',
      'Keep the room cool, dark and quiet. Use an eye mask if needed.',
      'No caffeine after 2 PM. Its half-life is 5 to 6 hours.',
    ],
  },
  {
    icon: '⏱️',
    title: 'Pomodoro study method',
    steps: [
      'Work on one task for 25 minutes with the phone out of reach.',
      'Break for 5 minutes. Stand up and move.',
      'After four rounds, break for 30 minutes.',
      'Track completed rounds. Progress you see builds motivation.',
    ],
  },
  {
    icon: '🚶',
    title: 'Movement snacks',
    steps: [
      'Take a 10-minute walk after every two study blocks.',
      'Stretch your neck, shoulders and wrists each hour.',
      '20 squats or a flight of stairs resets circulation and focus.',
      'Exercise beats caffeine for afternoon energy dips.',
    ],
  },
  {
    icon: '🧭',
    title: 'Grounding 5-4-3-2-1',
    steps: [
      'Name 5 things you see around you.',
      'Name 4 things you feel: chair, feet, fabric, air.',
      'Name 3 sounds you hear.',
      'Name 2 things you smell and 1 you taste. Panic loses its grip.',
    ],
  },
  {
    icon: '📓',
    title: 'Worry download',
    steps: [
      'Before bed, write every open worry on paper for 5 minutes.',
      'Mark the ones you control. Pick one action for tomorrow.',
      'Close the notebook. The worries are stored, not circling.',
      'Research links this practice to faster sleep onset.',
    ],
  },
  {
    icon: '🤝',
    title: 'Stay connected',
    steps: [
      'Isolation deepens burnout. Schedule one social contact a day.',
      'Study with a friend twice a week, even in silence.',
      'Tell someone how the semester feels. Naming stress shrinks it.',
      'If two weeks pass with no relief, book a counselling session.',
    ],
  },
];

export default function Wellness() {
  return (
    <>
      <Navbar />
      <div className="wellness-page">
        <div className="wellness-hero">
          <p className="wellness-eyebrow">Wellness toolkit</p>
          <h1>Tools for the hard weeks</h1>
          <p className="wellness-sub">
            Burnout is more than tiredness. These techniques target stress,
            sleep, focus and isolation. Start with two minutes of breathing.
          </p>
        </div>

        <BreathingCircle />

        <div className="technique-grid">
          {TECHNIQUES.map((t) => (
            <div key={t.title} className="technique-card card">
              <div className="technique-icon">{t.icon}</div>
              <h3>{t.title}</h3>
              <ol>
                {t.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
