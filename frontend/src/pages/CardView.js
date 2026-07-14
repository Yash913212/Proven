import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const SCORE_COLOR = score =>
  score >= 80 ? '#ffb703' : score >= 55 ? '#5eead4' : '#fb7185';

function ScoreRing({ score }) {
  const color = SCORE_COLOR(score);
  const size  = 120;
  const r     = 44;
  const circ  = 2 * Math.PI * r;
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
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border)" strokeWidth="5" />
        <circle
          cx={size/2} cy={size/2} r={r} fill="none"
          stroke={color} strokeWidth="5" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          transform={`rotate(-90 ${size/2} ${size/2})`}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.16,1,.3,1)', filter: `drop-shadow(0 0 6px ${color}88)` }}
        />
      </svg>
      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 28, lineHeight: 1, color }}>{displayScore}</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--tm)' }}>/100</div>
      </div>
    </div>
  );
}

/* ── 3D Tilt Card ── */
function TiltCard({ children, style = {} }) {
  const cardRef = useRef(null);
  const handleMove = useCallback((e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg)`;
    card.classList.add('tilt-active');
    const sheen = card.querySelector('.holo-sheen');
    if (sheen) sheen.style.backgroundPosition = `${(x + 0.5) * 100}% ${(y + 0.5) * 100}%`;
  }, []);
  const handleLeave = useCallback(() => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = '';
    card.classList.remove('tilt-active');
  }, []);
  return (
    <div ref={cardRef} className="dna-card" style={style} onMouseMove={handleMove} onMouseLeave={handleLeave}>
      <div className="holo-sheen" />
      {children}
    </div>
  );
}

export default function CardView() {
  const { cardId } = useParams();
  const [data, setData]   = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get(`/api/result/card/${cardId}`)
      .then(r => setData(r.data))
      .catch(() => setError('Card not found or has been removed.'));
  }, [cardId]);

  if (error) return (
    <div className="page-wrapper">
      <div className="public-wrap" style={{ textAlign: 'center', paddingTop: '6rem' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 48, marginBottom: 16 }}>404</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--ts)', marginBottom: 24 }}>{error}</div>
        <a href="/" className="back-link">← Try Proven yourself</a>
      </div>
    </div>
  );

  if (!data) return (
    <div className="page-wrapper">
      <div className="loading-wrap"><div className="spinner" /></div>
    </div>
  );

  const initials   = data.studentName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const scoreColor = SCORE_COLOR(data.score);

  return (
    <div className="page-wrapper" style={{ paddingTop: '100px' }}>
      <div className="public-wrap" style={{ maxWidth: '620px' }}>
        {/* ── BRAND HEADER ── */}
        <div className="public-header" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2.5rem', flexWrap: 'wrap' }}>
          <div>
            <div className="public-brand" style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', color: 'var(--ng)', fontWeight: '600', marginBottom: '4px' }}>&lt; PROVEN &gt;</div>
            <div className="public-tagline" style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--tm)' }}>// AI-powered skill verification</div>
          </div>
          <span className="badge badge-success" style={{ background: 'rgba(255,178,77,0.12)', border: '1px solid rgba(255,178,77,0.25)', marginLeft: 'auto' }}>✓ VERIFIED</span>
        </div>

        {/* ── SKILL CARD ── */}
        <div className="glass-card" style={{ padding: '2.5rem', marginBottom: '2rem' }}>
          <TiltCard style={{ marginBottom: 0 }}>
            <div className="card-scanline" />
            <div className="dna-card-top" style={{ flexWrap: 'wrap', gap: '16px', marginBottom: '1.5rem' }}>
              <div className="avatar-circle large" style={{ background: `linear-gradient(135deg, ${scoreColor}44, ${scoreColor}22)`, borderColor: `${scoreColor}66` }}>{initials}</div>
              <div style={{ flex: 1 }}>
                <div className="card-person-name" style={{ fontSize: '22px', marginBottom: '4px' }}>{data.studentName}</div>
                <div className="card-person-role" style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--ts)' }}>{data.skill} Developer</div>
              </div>
              <ScoreRing score={data.score} />
            </div>
            <div className="card-divider" style={{ margin: '1rem 0' }} />
            <div className="card-stats-row" style={{ justifyContent: 'space-around', textAlign: 'center', marginBottom: '1rem' }}>
              <div className="card-stat">
                <div className="card-stat-label" style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--tm)', letterSpacing: '0.1em', marginBottom: '4px' }}>SCORE</div>
                <div className="card-stat-val" style={{ color: scoreColor, fontSize: '18px', fontWeight: '600' }}>{data.score} / 100</div>
              </div>
              <div className="card-stat">
                <div className="card-stat-label" style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--tm)', letterSpacing: '0.1em', marginBottom: '4px' }}>LEVEL</div>
                <div className="card-stat-val" style={{ fontSize: '18px', fontWeight: '600' }}>{data.grade}</div>
              </div>
              <div className="card-stat">
                <div className="card-stat-label" style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--tm)', letterSpacing: '0.1em', marginBottom: '4px' }}>VERIFIED</div>
                <div className="card-stat-val" style={{ fontSize: '13px', fontWeight: '600' }}>
                  {new Date(data.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
              </div>
            </div>
            {data.summary && (
              <p style={{ fontSize: '13px', color: 'var(--ts)', lineHeight: '1.7', marginBottom: '1rem', padding: '12px 14px', background: 'var(--bg-raised)', borderRadius: '10px', borderLeft: `3px solid var(--nc)` }}>{data.summary}</p>
            )}
            <div className="tag-row" style={{ marginBottom: '1rem' }}>
              {data.concepts?.map((c, i) => (
                <span key={i} className="tag" style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', padding: '4px 12px', borderRadius: '20px', border: '1px solid var(--border)', color: 'var(--tm)' }}>{c}</span>
              ))}
            </div>
            <div className="verified-row" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
              <span className="verified-text" style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--ng)' }}>✓ AI-verified by Proven</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--tm)' }}>Not self-reported</span>
            </div>
          </TiltCard>
        </div>

        {/* ── FOOTER CTA ── */}
        <div style={{ textAlign: 'center', padding: '2rem 0' }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--ts)', marginBottom: '16px' }}>Inspired? Prove your own skills with Proven.</p>
          <a href="/" style={{
            display: 'inline-block', textDecoration: 'none',
            background: 'linear-gradient(135deg, #ffb703, #5eead4)', color: '#000',
            padding: '12px 28px', borderRadius: '8px', fontFamily: 'var(--font-mono)',
            fontSize: '13px', fontWeight: '600', border: 'none', cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(255,178,77,0.25)', transition: 'all .25s'
          }} onMouseEnter={e => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 8px 32px rgba(255,178,77,0.35)'; }} onMouseLeave={e => { e.target.style.transform = ''; e.target.style.boxShadow = '0 4px 20px rgba(255,178,77,0.25)'; }}>
            [ START VERIFICATION → ]
          </a>
        </div>
        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <a href="/" style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--nc)', textDecoration: 'none' }} onMouseEnter={e => e.target.style.textDecoration = 'underline'} onMouseLeave={e => e.target.style.textDecoration = 'none'}>← Back to Proven</a>
        </div>
      </div>
    </div>
  );
}
