import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { triggerRipple, makeMagnetic, resetMagnetic } from '../App';

const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes scan { 0% { top: -6px; opacity: 1; } 80% { top: 100%; opacity: 1; } 100% { top: 100%; opacity: 0; } }
  @keyframes mq { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  @keyframes pulse-g { 0%, 100% { box-shadow: 0 0 0 0 rgba(255,178,77,.4); } 50% { box-shadow: 0 0 0 6px rgba(255,178,77,0); } }
`;
document.head.appendChild(styleSheet);

const SKILL_OPTIONS = [
  { name: 'C', category: 'Programming Languages', color: '#8dd3c7', icon: 'C', difficulty: 'Intermediate', description: 'Pointers, arrays, memory handling, and low-level problem solving.' },
  { name: 'C++', category: 'Programming Languages', color: '#80b1d3', icon: 'C++', difficulty: 'Advanced', description: 'OOP, STL, references, templates, and performance-focused coding.' },
  { name: 'Java', category: 'Programming Languages', color: '#fb7185', icon: 'J', difficulty: 'Intermediate', description: 'Classes, inheritance, collections, exceptions, and JVM basics.' },
  { name: 'Python', category: 'Programming Languages', color: '#ffb703', icon: 'Py', difficulty: 'Intermediate', description: 'Data structures, OOP, automation, and clean scripting patterns.' },
  { name: 'JavaScript', category: 'Programming Languages', color: '#f7df1e', icon: '{ }', difficulty: 'Intermediate', description: 'Closures, async code, DOM logic, and modern ES6+ features.' },
  { name: 'TypeScript', category: 'Programming Languages', color: '#3178c6', icon: 'TS', difficulty: 'Advanced', description: 'Static typing, generics, interfaces, and type-safe application logic.' },
  { name: 'HTML', category: 'Web Fundamentals', color: '#f97316', icon: '<>', difficulty: 'Beginner', description: 'Semantic markup, forms, accessibility, and page structure.' },
  { name: 'CSS', category: 'Web Fundamentals', color: '#5eead4', icon: '#', difficulty: 'Intermediate', description: 'Flexbox, Grid, animations, responsive layouts, and modern styling.' },
  { name: 'React', category: 'Frontend Frameworks', color: '#61dafb', icon: '⟳', difficulty: 'Advanced', description: 'Components, hooks, state management, and reusable UI architecture.' },
  { name: 'Next.js', category: 'Frontend Frameworks', color: '#c084fc', icon: 'N', difficulty: 'Advanced', description: 'Routing, SSR, server components, and production-ready React apps.' },
  { name: 'Angular', category: 'Frontend Frameworks', color: '#dd0031', icon: 'A', difficulty: 'Advanced', description: 'Components, services, dependency injection, and enterprise app patterns.' },
  { name: 'Vue.js', category: 'Frontend Frameworks', color: '#42b883', icon: 'V', difficulty: 'Advanced', description: 'Reactive data, components, directives, and SPA development.' },
  { name: 'Node.js', category: 'Backend Frameworks', color: '#68a063', icon: '▷', difficulty: 'Intermediate', description: 'APIs, middleware, event loop, and server-side JavaScript.' },
  { name: 'Express.js', category: 'Backend Frameworks', color: '#ffffff', icon: 'Ex', difficulty: 'Intermediate', description: 'Routing, middleware, REST APIs, and backend service design.' },
  { name: 'MongoDB', category: 'Databases', color: '#47a248', icon: '◉', difficulty: 'Intermediate', description: 'Documents, aggregation pipelines, indexes, and schema design.' },
  { name: 'SQL', category: 'Databases', color: '#fb7185', icon: '⊞', difficulty: 'Intermediate', description: 'JOINs, grouping, filtering, normalization, and query design.' },
  { name: 'Git', category: 'Tools', color: '#f05032', icon: 'G', difficulty: 'Beginner', description: 'Branching, commits, merge flow, collaboration, and version control.' },
  { name: 'GitHub', category: 'Tools', color: '#d1d5db', icon: 'GH', difficulty: 'Beginner', description: 'Pull requests, issues, code review, and repository workflow.' },
  { name: 'Tailwind CSS', category: 'UI Libraries', color: '#38bdf8', icon: 'Tw', difficulty: 'Intermediate', description: 'Utility-first styling, design systems, and rapid UI composition.' },
];

const SKILL_QUIZ_BANK = {
  'C': ['What is the difference between stack and heap memory?','Explain pointers with a simple example.','Why is pass-by-value important in C?'],
  'C++': ['What is the difference between a class and a struct?','When would you use a reference instead of a pointer?','What is the purpose of RAII?'],
  'Java': ['What is the difference between JDK, JRE, and JVM?','Explain method overloading and overriding.','Why are Java collections useful?'],
  'Python': ['What is the difference between a list and a tuple?','How do list comprehensions improve readability?','What is the use of decorators?'],
  'JavaScript': ['What is closure in JavaScript?','Explain async/await with an example.','How does event bubbling work?'],
  'TypeScript': ['Why use interfaces in TypeScript?','What are generics used for?','How does TypeScript help prevent runtime bugs?'],
  'HTML': ['Why is semantic HTML important?','What is the role of form labels?','How does accessibility improve web apps?'],
  'CSS': ['What is the difference between Flexbox and Grid?','How do media queries help responsive design?','What are CSS custom properties used for?'],
  'React': ['What problem do hooks solve?','Explain props versus state.','Why are keys important in lists?'],
  'Next.js': ['When would you use server-side rendering?','What is the difference between pages and app routing?','Why is Next.js useful for production apps?'],
  'Angular': ['What is dependency injection in Angular?','How do components communicate?','Why are services used in Angular?'],
  'Vue.js': ['What is the Vue reactivity system?','How do directives work?','Why are computed properties useful?'],
  'Node.js': ['What is the event loop?','Why are middleware functions useful?','How do you build a REST API in Node.js?'],
  'Express.js': ['What is the role of middleware?','How do route handlers work?','Why is Express popular for APIs?'],
  'MongoDB': ['What is the difference between embedding and referencing?','Why are indexes important?','What is an aggregation pipeline?'],
  'SQL': ['What is the difference between INNER JOIN and LEFT JOIN?','How do indexes affect query performance?','What is normalization?'],
  'Git': ['What is the purpose of branching?','What is the difference between merge and rebase?','Why do commits matter in version control?'],
  'GitHub': ['What is a pull request?','How do issues help project management?','Why are code reviews important?'],
  'Tailwind CSS': ['What are utility classes?','Why use Tailwind instead of custom CSS in some projects?','How do responsive prefixes work?'],
};

/* ── Animated counter ── */
function Counter({ target, duration = 2000 }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true;
        let start = null;
        const step = (ts) => {
          if (!start) start = ts;
          const p = Math.min((ts - start) / duration, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          setVal(Math.floor(ease * target));
          if (p < 1) requestAnimationFrame(step);
          else setVal(target);
        };
        requestAnimationFrame(step);
      }
    }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [target, duration]);
  return <span ref={ref}>{val.toLocaleString()}</span>;
}

/* ── Reveal hook ── */
function useReveal() {
  useEffect(() => {
    const obs = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('visible');
    }), { threshold: 0.12 });
    document.querySelectorAll('.reveal, .stagger-enter').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);
}

/* ── Hero word stagger ── */
function StaggerWords({ text, baseDelay = 0 }) {
  return text.split(' ').map((word, i) => (
    <span key={i} className="hero-word" style={{ animationDelay: `${baseDelay + i * 0.1}s`, marginRight: '0.25em' }}>
      {word}
    </span>
  ));
}

/* ── Typewriter subtitle ── */
function Typewriter({ lines, speed = 35, pause = 1200 }) {
  const [text, setText] = useState('');
  const [lineIdx, setLineIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (lineIdx >= lines.length) { setDone(true); return; }
    const line = lines[lineIdx];
    if (charIdx <= line.length) {
      const timeout = setTimeout(() => {
        setText(lines.slice(0, lineIdx).join('') + line.slice(0, charIdx));
        setCharIdx(c => c + 1);
      }, speed);
      return () => clearTimeout(timeout);
    } else {
      const timeout = setTimeout(() => {
        setLineIdx(l => l + 1);
        setCharIdx(0);
      }, pause);
      return () => clearTimeout(timeout);
    }
  }, [lineIdx, charIdx, lines, speed, pause]);

  return <span className={done ? '' : 'typewriter-line'}>{text}</span>;
}

/* ── Skill card mouse tracking ── */
function handleCardMouse(e) {
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const rotX = ((y / rect.height) - 0.5) * -14;
  const rotY = ((x / rect.width) - 0.5) * 14;
  card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.03,1.03,1.03)`;
}
function handleCardLeave(e) {
  const card = e.currentTarget;
  card.style.transition = 'transform 0.6s cubic-bezier(0.34,1.56,0.64,1)';
  card.style.transform  = 'perspective(900px) rotateX(0) rotateY(0) scale3d(1,1,1)';
  setTimeout(() => card.style.transition = '', 600);
}

/* ── Animated footer status ── */
function FooterStatus() {
  const [statusText, setStatusText] = useState('');
  const fullText = 'STATUS: ALL SYSTEMS OPERATIONAL';
  const started = useRef(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true;
        let i = 0;
        const type = () => {
          if (i <= fullText.length) {
            setStatusText(fullText.slice(0, i));
            i++;
            setTimeout(type, 30);
          }
        };
        type();
      }
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--tm)', display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--ng)', display: 'inline-block', animation: 'pulse-g 2s ease-in-out infinite' }} />
      {statusText}<span className="cursor" style={{ color: 'var(--ng)' }}>_</span>
    </div>
  );
}

export default function Home() {
  const [name, setName]       = useState('');
  const [skill, setSkill]     = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  
  // Quiz Flow States
  const [quizMode, setQuizMode] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [generatingChallenge, setGeneratingChallenge] = useState(false);
  const navigate = useNavigate();
  useReveal();

  const groupedSkills = SKILL_OPTIONS.reduce((groups, option) => {
    if (!groups[option.category]) groups[option.category] = [];
    groups[option.category].push(option);
    return groups;
  }, {});

  const handleStart = async () => {
    if (!name.trim() || !skill) return;
    setLoading(true); setError('');
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const quizResponse = await axios.post('/api/challenge/quiz', { skill }, config);
      let data = quizResponse.data?.questions || [];
      // Fallback if LLM fails to return proper options
      if (data.length > 0 && !data[0].options) {
        data = data.map(q => ({
          ...q,
          options: ["True", "False", "It depends", "None of the above"],
          answer: 0
        }));
      }
      setQuizQuestions(data.slice(0, 10));
      setQuizMode(true);
      setCurrentQ(0);
      setAnswers([]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate quiz. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (index) => {
    const newAnswers = [...answers, index];
    setAnswers(newAnswers);
    if (currentQ < quizQuestions.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      finishQuiz(newAnswers);
    }
  };

  const finishQuiz = async (finalAnswers) => {
    setGeneratingChallenge(true);
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const challengeResponse = await axios.post('/api/challenge/generate', { skill }, config);
      navigate('/challenge', { state: { name: name.trim(), skill, ...challengeResponse.data, quizScore: finalAnswers } });
    } catch {
      setError('Failed to generate final challenge. Please try again.');
      setQuizMode(false);
    } finally {
      setGeneratingChallenge(false);
    }
  };

  return (
    <div style={{ position: 'relative', zIndex: 2 }}>
      {/* ── QUIZ OVERLAY ── */}
      {quizMode && (
        <div className="quiz-overlay">
          <div className="quiz-overlay-inner">
            {generatingChallenge ? (
              <div className="quiz-evaluating">
                <div className="spinner"></div>
                <h2>Evaluating Results...</h2>
                <p>Generating your final {skill} workspace</p>
              </div>
            ) : (
              <div className="quiz-question-card reveal">
                <div className="quiz-progress-bar">
                  <div className="quiz-progress-fill" style={{ width: `${((currentQ) / quizQuestions.length) * 100}%` }}></div>
                </div>
                <div className="quiz-q-header">
                  <span className="quiz-badge" style={{ background: 'rgba(255,178,77,0.1)', color: 'var(--ng)' }}>
                    {quizQuestions[currentQ]?.difficulty || 'Medium'}
                  </span>
                  <span className="quiz-q-counter">QUESTION {currentQ + 1} OF {quizQuestions.length}</span>
                </div>
                <h2 className="quiz-q-text">{quizQuestions[currentQ]?.question}</h2>
                <div className="quiz-options">
                  {quizQuestions[currentQ]?.options?.map((opt, i) => (
                    <button key={i} className="quiz-option-btn" onClick={() => handleAnswer(i)}>
                      <span className="opt-letter">{String.fromCharCode(65 + i)}</span>
                      <span className="opt-text">{opt}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── HERO SECTION ── */}
      <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative', paddingTop: 80 }}>
        <div className="page-inner" style={{ maxWidth: 720, textAlign: 'center' }}>
          <div className="home-hero reveal">
            <span className="home-label">&gt; AI-POWERED SKILL VERIFICATION<span className="cursor" style={{ color: 'var(--nc)' }}>_</span></span>
            <h1 className="home-h1">
              <span className="line1"><StaggerWords text="PROVE YOUR" baseDelay={0.2} /></span>
              <span className="line2"><StaggerWords text="REAL SKILLS." baseDelay={0.5} /></span>
            </h1>
            <p className="home-sub">
              <Typewriter lines={['No fake resumes. No self-reported skills. ', 'Just real AI-tested challenges and verified proof.']} speed={30} pause={600} />
            </p>
            <p className="home-trust">// 2,400+ students verified · 0 fake scores · 100% AI-evaluated</p>
          </div>

          {/* ── FORM CARD ── */}
          <div className="hero-form-card reveal" style={{ transitionDelay: '0.1s' }}>
            <div className="field-premium">
              <label>YOUR NAME</label>
              <input type="text" className="hero-input" placeholder="e.g. John Doe" value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleStart()} />
            </div>
            <div className="field-premium" style={{ marginBottom: skill ? 24 : 0 }}>
              <label>SELECT SKILL</label>
              <select className="skill-select hero-input" value={skill} onChange={(e) => setSkill(e.target.value)}>
                <option value="">Choose a skill or framework</option>
                {Object.entries(groupedSkills).map(([category, options]) => (
                  <optgroup key={category} label={category}>
                    {options.map(option => (<option key={option.name} value={option.name}>{option.name}</option>))}
                  </optgroup>
                ))}
              </select>
            </div>

            {skill && (
              <div className="hero-quiz-preview reveal">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span style={{ color: 'var(--nc)' }}>⚡</span>
                    <span style={{ color: 'var(--ts)' }}>10 AI-generated questions · 8 min</span>
                  </div>
                  <span style={{ color: 'var(--nc)', opacity: 0.7 }}>Ready</span>
                </div>
              </div>
            )}

            {error && <div className="error-msg" style={{ marginTop: 16 }}>{error}</div>}

            <button
              className="hero-submit-btn magnetic-btn"
              onClick={(e) => { triggerRipple(e); handleStart(); }}
              onMouseMove={makeMagnetic}
              onMouseLeave={resetMagnetic}
              disabled={!name.trim() || !skill || loading}
            >
              {loading ? 'GENERATING WORKSPACE...' : 'START VERIFICATION →'}
            </button>
          </div>
        </div>

        {/* Scroll hint */}
        <div style={{ position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, zIndex: 10 }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--tm)', letterSpacing: '.2em' }}>SCROLL TO EXPLORE</span>
          <div style={{ width: 1, height: 48, background: 'rgba(255,255,255,.15)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: -6, left: -2, width: 5, height: 5, borderRadius: '50%', background: 'var(--ng)', animation: 'scan 2s ease-in-out infinite' }} />
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="how-section" id="how">
        <div className="how-header">
          <div className="section-label reveal">// HOW_IT_WORKS</div>
          <h2 className="section-h reveal reveal-d1">Three steps.<br />Zero shortcuts.</h2>
        </div>
        <div className="steps-row">
          <div className="step-card stagger-enter d1">
            <div className="step-num">01</div>
            <div className="step-icon" style={{ background: 'linear-gradient(135deg,rgba(255,178,77,.2),rgba(255,178,77,.05))', color: 'var(--ng)' }}>▸</div>
            <h3>Pick a Skill</h3>
            <p>Choose from programming languages, frameworks, databases, and tools. Each skill tests real-world competency.</p>
            <div className="step-tags"><span className="step-tag">18+ Skills</span><span className="step-tag">6-8 min</span></div>
          </div>
          <div className="step-connector"><svg width="40" height="80" viewBox="0 0 40 80"><line x1="20" y1="0" x2="20" y2="80" stroke="var(--border)" strokeWidth="2" strokeDasharray="8" strokeDashoffset="0" className="flow-line" /><polygon points="20,75 15,65 25,65" fill="var(--border)" /></svg></div>
          <div className="step-card stagger-enter d3">
            <div className="step-num">02</div>
            <div className="step-icon" style={{ background: 'linear-gradient(135deg,rgba(94,234,212,.2),rgba(94,234,212,.05))', color: 'var(--nc)' }}>⚡</div>
            <h3>Solve Challenge</h3>
            <p>Answer a unique, AI-generated challenge. No multiple choice. No shortcuts. Just you and the code.</p>
            <div className="step-tags"><span className="step-tag">Unique Q</span><span className="step-tag">No hints</span></div>
          </div>
          <div className="step-connector"><svg width="40" height="80" viewBox="0 0 40 80"><line x1="20" y1="0" x2="20" y2="80" stroke="var(--border)" strokeWidth="2" strokeDasharray="8" strokeDashoffset="0" className="flow-line" style={{ animationDelay: '0.5s' }} /><polygon points="20,75 15,65 25,65" fill="var(--border)" /></svg></div>
          <div className="step-card stagger-enter d5">
            <div className="step-num">03</div>
            <div className="step-icon" style={{ background: 'linear-gradient(135deg,rgba(251,113,133,.2),rgba(251,113,133,.05))', color: 'var(--np)' }}>✓</div>
            <h3>Get Verified</h3>
            <p>AI evaluates instantly. Share your verified card. Employers trust real skills.</p>
            <div className="step-tags"><span className="step-tag">Instant</span><span className="step-tag">Shareable</span></div>
          </div>
        </div>
      </section>

      {/* ── SKILLS SECTION ── */}
      <section className="skills-section" id="skills">
        <div className="skills-header">
          <div className="section-label reveal">// SKILLS_AVAILABLE</div>
          <h2 className="section-h reveal reveal-d1">Pick your skill.</h2>
          <p className="reveal reveal-d2" style={{ color: 'var(--ts)', fontSize: 16 }}>Every challenge is unique. Every card is earned. Now with a broader language and framework catalog.</p>
        </div>
        <div className="skills-strip">
          <div className="skills-track">
            {[...SKILL_OPTIONS, ...SKILL_OPTIONS].map((s, i) => (
              <div key={`${s.name}-${i}`} className="skill-card hover-scale" onMouseMove={handleCardMouse} onMouseLeave={handleCardLeave} style={{ background: `linear-gradient(145deg, ${s.color}0A, ${s.color}05)`, animationDelay: `${(i % SKILL_OPTIONS.length) * 0.05}s` }}>
                <div className="card-scanline" />
                <div className="pulse-dot" style={{ background: s.color, color: s.color }} />
                <div className="card-top-row">
                  <span className="card-type">{s.category}</span>
                  <span className="card-diff" style={{ background: `${s.color}18`, color: s.color }}>{s.difficulty}</span>
                </div>
                <div className="card-icon" style={{ color: s.color, textShadow: `0 0 40px ${s.color}80` }}>{s.icon}</div>
                <div className="card-name">{s.name}</div>
                <div className="card-desc">{s.description}</div>
                <div className="card-footer">
                  <span className="card-time">~{['JavaScript', 'SQL', 'MongoDB'].includes(s.name) ? '7' : '8'} min</span>
                  <button className="card-start" style={{ borderColor: s.color, color: s.color }} onClick={() => { setSkill(s.name); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>[ START ]</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS SECTION ── */}
      <section className="stats-section" id="stats">
        <div className="stats-grid">
          <div className="stat-item reveal"><div><div className="stat-num"><Counter target={2400} /></div><div className="stat-suffix">+</div></div><div className="stat-label">Students Verified</div></div>
          <div className="stat-item reveal reveal-d1"><div><div className="stat-num"><Counter target={100} /></div><div className="stat-suffix">%</div></div><div className="stat-label">AI-Evaluated</div></div>
          <div className="stat-item reveal reveal-d2"><div><div className="stat-num"><Counter target={8} /></div><div className="stat-suffix">+</div></div><div className="stat-label">Skills Available</div></div>
          <div className="stat-item reveal reveal-d3"><div><div className="stat-num"><Counter target={0} /></div></div><div className="stat-label">Fake Scores</div></div>
        </div>

      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: 'var(--bg-card)', padding: '48px', borderTop: '1px solid var(--border)', position: 'relative', zIndex: 2 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20, maxWidth: 960, margin: '0 auto' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16, color: 'var(--ng)', marginBottom: 4 }}>&lt; PROVEN &gt;</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--tm)' }}>Real proof for real skills.</div>
          </div>
          <FooterStatus />
        </div>
      </footer>
    </div>
  );
}
