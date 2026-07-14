import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { triggerRipple, makeMagnetic, resetMagnetic } from '../App';

const SKILL_COLORS = {
  JavaScript: '#ffb703', React: '#5eead4', Python: '#ffb703',
  SQL: '#fb7185', 'Node.js': '#68a063', CSS: '#5eead4',
  TypeScript: '#3178c6', MongoDB: '#47a248',
};

function Timer() {
  const [secs, setSecs] = useState(0);
  useEffect(() => { const t = setInterval(() => setSecs(s => s + 1), 1000); return () => clearInterval(t); }, []);
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  const cls = secs > 600 ? 'danger' : secs > 300 ? 'warning' : '';
  return <span className={`timer-badge ${cls}`}>⏱ {m}:{s}</span>;
}

function QuizSkeleton() {
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="skeleton-pulse" style={{ height: 60, borderRadius: 14 }} />
      ))}
    </div>
  );
}

export default function Challenge() {
  const { state }  = useLocation();
  const navigate   = useNavigate();
  const [answer, setAnswer]   = useState('');
  const [hint, showHint]      = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState(state?.quizQuestions || []);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState('');
  const [error, setError]     = useState('');
  const [visibleQuestions, setVisibleQuestions] = useState(0);
  const [focused, setFocused] = useState(false);
  const taskRef = useRef(null);
  const editorRef = useRef(null);

  useEffect(() => {
    if (!state?.skill || quizQuestions.length) return;

    let active = true;
    setQuizLoading(true);
    axios.post('/api/challenge/quiz', { skill: state.skill })
      .then(({ data }) => {
        if (!active) return;
        const qs = Array.isArray(data?.questions) ? data.questions.slice(0, 10) : [];
        setQuizQuestions(qs);
      })
      .catch(() => {
        if (!active) return;
        setQuizError('Unable to load the quiz questions right now.');
      })
      .finally(() => {
        if (active) setQuizLoading(false);
      });

    return () => { active = false; };
  }, [state?.skill, quizQuestions.length]);

  useEffect(() => {
    if (quizQuestions.length && visibleQuestions < quizQuestions.length) {
      const t = setTimeout(() => setVisibleQuestions(v => v + 1), 80);
      return () => clearTimeout(t);
    }
  }, [quizQuestions.length, visibleQuestions]);

  useEffect(() => {
    if (taskRef.current) {
      taskRef.current.style.setProperty('--mx', '50%');
      taskRef.current.style.setProperty('--my', '50%');
    }
  }, []);

  const handleMouseMove = (e) => {
    if (taskRef.current) {
      const rect = taskRef.current.getBoundingClientRect();
      taskRef.current.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
      taskRef.current.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
    }
  };

  if (!state) return (
    <div className="page-wrapper page-enter">
      <div className="page-inner" style={{ textAlign: 'center', paddingTop: '6rem' }}>
        <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }}>⚡</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--ts)', marginBottom: 8 }}>No challenge found.</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--tm)', marginBottom: 24 }}>Start a new challenge from the home page.</div>
        <button className="btn-secondary" onClick={() => navigate('/')}>← Go back home</button>
      </div>
    </div>
  );

  const color = SKILL_COLORS[state.skill] || 'var(--nc)';
  const progressPct = answer.length > 0 ? Math.min((answer.length / 500) * 100, 100) : 0;

  const handleSubmit = async () => {
    if (!answer.trim()) { setError('Please write your answer first!'); return; }
    setSubmitting(true); setError('');
    try {
      const { data } = await axios.post('/api/result/evaluate', {
        studentName: state.name, skill: state.skill, task: state.task, answer,
      });
      navigate('/result', { state: { ...data, name: state.name, skill: state.skill } });
    } catch {
      setError('Evaluation failed. Please try again.');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="page-wrapper page-enter" style={{ paddingTop: '100px' }}>
      <div className="page-inner">
        {/* ── HEADER ── */}
        <div className="challenge-header" style={{ marginBottom: '2rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span className="badge badge-skill" style={{ borderColor: `${color}44`, color, background: `${color}18` }}>{state.skill}</span>
            <span className="challenge-meta">
              Challenge for <strong style={{ color: 'var(--tp)' }}>{state.name}</strong>
            </span>
          </div>
          <Timer />
        </div>

        {/* ── TASK CARD ── */}
        <div
          ref={taskRef}
          onMouseMove={handleMouseMove}
          className="glass-card challenge-task-glow"
          style={{ marginBottom: '1.5rem', position: 'relative', overflow: 'hidden' }}
        >
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color, letterSpacing: '0.15em', marginBottom: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>// YOUR_TASK</span>
            <span style={{ width: 4, height: 4, borderRadius: '50%', background: color, display: 'inline-block', animation: 'glowPulse 2s ease-in-out infinite' }} />
          </div>
          <p style={{ fontSize: '16px', lineHeight: '1.8', color: 'var(--tp)', borderLeft: `3px solid ${color}`, paddingLeft: '16px', marginBottom: '16px' }}>{state.task}</p>

          {hint && (
            <div style={{
              background: 'rgba(251,113,133,0.06)',
              border: '1px solid rgba(251,113,133,0.15)',
              borderRadius: '12px',
              padding: '14px 16px',
              fontSize: '13px',
              color: 'var(--ts)',
              marginBottom: '16px',
              lineHeight: '1.7',
              animation: 'pageFadeIn 0.3s ease forwards'
            }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#fb7185', letterSpacing: '0.1em', marginBottom: '6px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>💡</span> HINT
              </div>
              {state.hint}
            </div>
          )}

          <button
            className="btn-outline-sm"
            onClick={() => showHint(!hint)}
            style={{ marginTop: '4px', padding: '8px 16px', fontSize: '12px', transition: 'all .2s' }}
          >
            {hint ? '[ HIDE HINT ]' : '[ 💡 SHOW HINT ]'}
          </button>
        </div>

        {/* ── QUIZ SECTION ── */}
        <div className="quiz-stage-card" style={{ marginBottom: '1.5rem' }}>
          <div className="quiz-stage-header">
            <div>
              <div className="task-label" style={{ marginBottom: 8 }}>// QUIZ_STAGE</div>
              <h2 className="quiz-stage-title">10 Question Quiz</h2>
            </div>
            <div className="quiz-stage-meta" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>Easy → Hard</span>
              {quizQuestions.length > 0 && (
                <span style={{ color: 'var(--ng)' }}>· {visibleQuestions}/{quizQuestions.length}</span>
              )}
            </div>
          </div>

          {quizQuestions.length > 0 && (
            <div className="progress-bar-track" style={{ marginBottom: 14 }}>
              <div className="progress-bar-fill" style={{ width: `${(visibleQuestions / quizQuestions.length) * 100}%` }} />
            </div>
          )}

          {quizLoading ? (
            <QuizSkeleton />
          ) : quizError ? (
            <div className="error-msg" style={{ marginTop: 0 }}>{quizError}</div>
          ) : (
            <div className="quiz-stage-list">
              {quizQuestions.slice(0, 10).map((item, index) => (
                <div
                  key={`${item.question}-${index}`}
                  className="quiz-stage-item"
                  style={{
                    opacity: index < visibleQuestions ? 1 : 0,
                    animation: index < visibleQuestions ? `dealCard 0.45s ${index * 0.06}s cubic-bezier(.16,1,.3,1) both` : 'none',
                  }}
                >
                  <div className="quiz-stage-number" style={{
                    background: index < visibleQuestions
                      ? 'linear-gradient(135deg, var(--ng), var(--nc))'
                      : 'var(--bg-raised)',
                    color: index < visibleQuestions ? '#04110a' : 'var(--tm)',
                    transition: 'all 0.3s',
                  }}>
                    {index + 1}
                  </div>
                  <div className="quiz-stage-content">
                    {item.difficulty && (
                      <span className="quiz-stage-difficulty" style={{ color: 'var(--ng)' }}>{item.difficulty}</span>
                    )}
                    <p className="quiz-stage-question">{item.question || item}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── CODE EDITOR ── */}
        <div
          className="code-editor-wrap"
          style={{
            marginBottom: '1.5rem',
            boxShadow: focused ? `0 0 0 1px ${color}44, 0 8px 32px rgba(0,0,0,0.3)` : undefined,
            transition: 'box-shadow 0.3s',
          }}
        >
          <div className="editor-topbar">
            <div className="editor-dots">
              <div className="editor-dot" style={{ background: '#ff5f57' }} />
              <div className="editor-dot" style={{ background: '#febc2e' }} />
              <div className="editor-dot" style={{ background: '#28c840' }} />
            </div>
            <div className="editor-label">
              answer.
              {state.skill === 'JavaScript' || state.skill === 'TypeScript' ? 'ts' :
               state.skill === 'Python' ? 'py' :
               state.skill === 'CSS' ? 'css' :
               state.skill === 'SQL' ? 'sql' : 'txt'}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: answer.length > 500 ? 'var(--np)' : 'var(--tm)' }}>
              {answer.length} chars
            </div>
          </div>
          <textarea
            ref={editorRef}
            className="code-textarea"
            placeholder={`// Write your ${state.skill} answer or code here...\n// Show what you actually know — no shortcuts.`}
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            spellCheck={false}
          />
          {answer.length > 0 && (
            <div className="progress-bar-track" style={{ margin: '0 20px 12px', height: 2 }}>
              <div
                className="progress-bar-fill"
                style={{
                  width: `${Math.min((answer.length / 1000) * 100, 100)}%`,
                  background: answer.length > 500
                    ? 'linear-gradient(90deg, var(--ng), var(--np))'
                    : 'linear-gradient(90deg, var(--ng), var(--nc))',
                }}
              />
            </div>
          )}
        </div>

        {error && (
          <div className="error-msg" style={{ marginBottom: '1rem', animation: 'pageFadeIn 0.3s ease' }}>
            {error}
          </div>
        )}

        {/* ── ACTION BUTTONS ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            className="btn-primary magnetic-btn"
            onClick={(e) => { triggerRipple(e); handleSubmit(); }}
            onMouseMove={makeMagnetic}
            onMouseLeave={resetMagnetic}
            disabled={submitting || !answer.trim()}
            style={{
              opacity: submitting || !answer.trim() ? 0.6 : 1,
              cursor: submitting || !answer.trim() ? 'not-allowed' : 'pointer',
            }}
          >
            {submitting ? '[ ⟳ AI IS EVALUATING... ]' : '[ SUBMIT FOR EVALUATION → ]'}
          </button>
          <button
            className="btn-secondary"
            onClick={() => navigate('/')}
            style={{ padding: '12px 24px', fontFamily: 'var(--font-mono)', fontSize: '13px' }}
          >
            ← BACK TO HOME
          </button>
        </div>
      </div>
    </div>
  );
}
