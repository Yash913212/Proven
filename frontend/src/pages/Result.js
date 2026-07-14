import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { triggerRipple } from '../App';

const SCORE_COLOR = score =>
  score >= 80 ? '#ffb703' : score >= 55 ? '#5eead4' : '#fb7185';

/* ── SVG score ring with animated count ── */
function ScoreRing({ score }) {
  const color  = SCORE_COLOR(score);
  const size   = 140;
  const r      = 54;
  const circ   = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let start = null;
    const animate = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / 1200, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.floor(eased * score));
      if (progress < 1) requestAnimationFrame(animate);
      else setDisplayScore(score);
    };
    const timer = setTimeout(() => requestAnimationFrame(animate), 300);
    return () => clearTimeout(timer);
  }, [score]);

  return (
    <div className="score-ring-wrap">
      <svg className="score-svg" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border)" strokeWidth="6" />
        <circle
          cx={size/2} cy={size/2} r={r} fill="none"
          stroke={color} strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size/2} ${size/2})`}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.16,1,.3,1)', filter: `drop-shadow(0 0 8px ${color}88)` }}
        />
      </svg>
      <div className="score-center">
        <div className="score-num" style={{ color }}>{displayScore}</div>
        <div className="score-sub">/ 100</div>
      </div>
    </div>
  );
}

/* ── 3D Tilt DNA Card ── */
function TiltCard({ children, className = '', style = {} }) {
  const cardRef = useRef(null);

  const handleMove = useCallback((e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg)`;
    card.classList.add('tilt-active');
    // Update holographic sheen position
    const sheen = card.querySelector('.holo-sheen');
    if (sheen) {
      sheen.style.backgroundPosition = `${(x + 0.5) * 100}% ${(y + 0.5) * 100}%`;
    }
  }, []);

  const handleLeave = useCallback(() => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = '';
    card.classList.remove('tilt-active');
  }, []);

  return (
    <div ref={cardRef} className={`dna-card ${className}`} style={style} onMouseMove={handleMove} onMouseLeave={handleLeave}>
      <div className="holo-sheen" />
      {children}
    </div>
  );
}

export default function Result() {
  const { state }  = useLocation();
  const navigate   = useNavigate();
  const [copied, setCopied] = useState(false);
  const confettiFired = useRef(false);

  // Confetti burst on high scores
  useEffect(() => {
    if (state?.score >= 75 && !confettiFired.current) {
      confettiFired.current = true;
      setTimeout(() => {
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: ['#ffb703', '#5eead4', '#fb7185', '#a78bfa'] });
        setTimeout(() => confetti({ particleCount: 60, spread: 100, origin: { y: 0.5, x: 0.3 } }), 300);
        setTimeout(() => confetti({ particleCount: 60, spread: 100, origin: { y: 0.5, x: 0.7 } }), 500);
      }, 800);
    }
  }, [state?.score]);

  if (!state) return (
    <div className="page-wrapper">
      <div className="page-inner" style={{ textAlign: 'center', paddingTop: '6rem' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--ts)', marginBottom: 20 }}>No result found.</div>
        <button className="btn-secondary" onClick={() => navigate('/')}>← Go back home</button>
      </div>
    </div>
  );

  const { score, grade, summary, strengths, improvements, concepts, cardId, name, skill } = state;
  const cardUrl   = `${window.location.origin}/card/${cardId}`;
  const initials  = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const scoreColor = SCORE_COLOR(score);

  const copyLink = (e) => {
    triggerRipple(e);
    navigator.clipboard.writeText(cardUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="page-wrapper" style={{ paddingTop: '100px' }}>
      <div className="page-inner">
        {/* ── HEADER ── */}
        <div className="result-header" style={{ marginBottom: '2.5rem', alignItems: 'center', gap: '12px' }}>
          <h1 className="result-h1" style={{ margin: 0 }}>Your Result</h1>
          <span className="badge badge-success glow-pulse" style={{ background: 'rgba(255,178,77,0.12)', border: '1px solid rgba(255,178,77,0.25)' }}>✓ VERIFIED</span>
        </div>

        {/* ── SCORE SHOWCASE ── */}
        <div className="glass-card score-showcase" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <ScoreRing score={score} />
          <div className="score-grade" style={{ color: scoreColor, fontSize: '28px', fontWeight: 700, marginBottom: '12px' }}>{grade}</div>
          <p className="score-summary" style={{ fontSize: '15px' }}>{summary}</p>
        </div>

        {/* ── AI FEEDBACK ── */}
        <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--ts)', letterSpacing: '0.15em', marginBottom: '20px', fontWeight: '600' }}>// AI_FEEDBACK</div>
          <div className="feedback-grid">
            <div className="feedback-col">
              <div className="fb-col-label" style={{ color: 'var(--ng)', fontWeight: '600', fontFamily: 'var(--font-mono)' }}><span>✅</span> STRENGTHS</div>
              {strengths?.map((s, i) => (
                <div key={i} className="fb-item green" style={{ backgroundColor: 'rgba(255,178,77,0.06)', border: '1px solid rgba(255,178,77,0.12)', animation: `dealCard 0.4s ${i * 0.08}s cubic-bezier(.16,1,.3,1) both` }}>
                  <span style={{ color: 'var(--ng)', flexShrink: 0, fontWeight: 'bold' }}>›</span> {s}
                </div>
              ))}
            </div>
            <div className="feedback-col">
              <div className="fb-col-label" style={{ color: 'var(--no)', fontWeight: '600', fontFamily: 'var(--font-mono)' }}><span>→</span> IMPROVE ON</div>
              {improvements?.map((s, i) => (
                <div key={i} className="fb-item amber" style={{ backgroundColor: 'rgba(251,113,133,0.06)', border: '1px solid rgba(251,113,133,0.12)', animation: `dealCard 0.4s ${(i + 3) * 0.08}s cubic-bezier(.16,1,.3,1) both` }}>
                  <span style={{ color: 'var(--no)', flexShrink: 0, fontWeight: 'bold' }}>›</span> {s}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── DNA CARD ── */}
        <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--ts)', letterSpacing: '0.15em', marginBottom: '20px', fontWeight: '600' }}>// PROVEN_CARD</div>
          <TiltCard>
            <div className="card-scanline" />
            <div className="dna-card-top" style={{ flexWrap: 'wrap', gap: '16px' }}>
              <div className="avatar-circle" style={{ background: `linear-gradient(135deg, ${scoreColor}44, ${scoreColor}22)`, borderColor: `${scoreColor}66` }}>{initials}</div>
              <div>
                <div className="card-person-name" style={{ fontSize: '18px' }}>{name}</div>
                <div className="card-person-role">{skill} Developer</div>
              </div>
              <div className="card-score-pill" style={{ background: scoreColor, marginLeft: 'auto' }}>{score}%</div>
            </div>
            <div className="card-divider" style={{ margin: '1rem 0' }} />
            <div className="card-stats-row" style={{ justifyContent: 'space-around', textAlign: 'center' }}>
              <div className="card-stat"><div className="card-stat-label">SCORE</div><div className="card-stat-val" style={{ color: scoreColor, fontSize: '18px' }}>{score} / 100</div></div>
              <div className="card-stat"><div className="card-stat-label">LEVEL</div><div className="card-stat-val" style={{ fontSize: '18px' }}>{grade}</div></div>
              <div className="card-stat"><div className="card-stat-label">DATE</div><div className="card-stat-val" style={{ fontSize: '13px' }}>{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div></div>
            </div>
            <div className="tag-row" style={{ marginTop: '1rem' }}>
              {concepts?.slice(0, 5).map((c, i) => <span key={i} className="tag">{c}</span>)}
            </div>
            <div className="verified-row" style={{ justifyContent: 'space-between', marginTop: '1rem', paddingTop: '1rem' }}>
              <span className="verified-text" style={{ color: 'var(--ng)' }}>✓ AI-verified</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--tm)' }}>Not self-reported</span>
            </div>
          </TiltCard>

          <div className="link-box" style={{ marginTop: '1rem', padding: '12px 16px', background: 'var(--bg-raised)', borderRadius: '10px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--ts)', wordBreak: 'break-all', border: '1px solid var(--border)' }}>
            {cardUrl}
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '1.5rem', flexWrap: 'wrap' }}>
            <button className="btn-primary" onClick={copyLink} style={{ flex: 1, minWidth: '200px' }}>
              {copied ? '✓ [ LINK COPIED! ]' : '[ COPY CARD LINK ]'}
            </button>
            <button className="btn-secondary" onClick={() => navigate('/')} style={{ padding: '12px 24px' }}>Test another skill</button>
          </div>
        </div>
      </div>
    </div>
  );
}
