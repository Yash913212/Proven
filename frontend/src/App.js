import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Home from './pages/Home';
import Challenge from './pages/Challenge';
import Result from './pages/Result';
import CardView from './pages/CardView';
import UserLogin from './pages/UserLogin';
import UserSignup from './pages/UserSignup';
import AdminLogin from './pages/AdminLogin';
import AdminSignup from './pages/AdminSignup';
import { ToastProvider } from './components/ui/Toast';
import { ShaderAnimation } from './components/ui/shader-animation';
import './App.css';

/* ── Page transition wrapper ── */
const pageVariants = {
  initial: { opacity: 0, y: 22, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -16, filter: 'blur(4px)' },
};
const pageTransition = {
  duration: 0.45,
  ease: [0.16, 1, 0.3, 1],
};

function PageWrap({ children }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={pageTransition}
    >
      {children}
    </motion.div>
  );
}

/* ── Scroll to top on route change ── */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

/* ── Cursor Glow Trail ── */
function CursorGlow() {
  const ref = useRef(null);
  useEffect(() => {
    let x = -100, y = -100, targetX = -100, targetY = -100;
    let hovering = false;
    const move = (e) => { targetX = e.clientX; targetY = e.clientY; };
    const checkHover = (e) => {
      const el = e.target.closest('button, a, .skill-card, .glass-card, .dna-card, input, textarea, select');
      const isHovering = !!el;
      if (isHovering !== hovering) {
        hovering = isHovering;
        if (ref.current) ref.current.classList.toggle('hovering', hovering);
      }
    };

    const animate = () => {
      x += (targetX - x) * 0.12;
      y += (targetY - y) * 0.12;
      if (ref.current) {
        ref.current.style.transform = `translate(${x - 18}px, ${y - 18}px)`;
      }
      requestAnimationFrame(animate);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseover', checkHover);
    requestAnimationFrame(animate);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseover', checkHover);
    };
  }, []);
  return <div ref={ref} className="cursor-glow" />;
}

/* ── Button ripple helper ── */
export function triggerRipple(e) {
  const btn = e.currentTarget;
  const rect = btn.getBoundingClientRect();
  btn.style.setProperty('--ripple-x', `${e.clientX - rect.left}px`);
  btn.style.setProperty('--ripple-y', `${e.clientY - rect.top}px`);
  btn.classList.remove('ripple');
  // Force reflow
  void btn.offsetWidth;
  btn.classList.add('ripple');
  setTimeout(() => btn.classList.remove('ripple'), 700);
}

/* ── Magnetic button helper ── */
export function makeMagnetic(e) {
  const btn = e.currentTarget;
  const rect = btn.getBoundingClientRect();
  const x = e.clientX - rect.left - rect.width / 2;
  const y = e.clientY - rect.top - rect.height / 2;
  btn.style.transform = `translate(${x * 0.12}px, ${y * 0.12}px)`;
}
export function resetMagnetic(e) {
  e.currentTarget.style.transform = '';
}

/* ── Particle Canvas ── */
function ParticleCanvas({ theme }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    let W, H;
    let hidden = false;
    const mouse = { x: -999, y: -999 };

    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    const onVisibility = () => { hidden = document.hidden; if (!hidden && !rafRef.current) { rafRef.current = requestAnimationFrame(draw); } };
    document.addEventListener('visibilitychange', onVisibility);

    const pts = Array.from({ length: 70 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.2 + 0.5,
    }));

    const draw = () => {
      rafRef.current = requestAnimationFrame(draw);
      if (hidden) return;
      ctx.clearRect(0, 0, W, H);
      const isDark = theme !== 'light';
      pts.forEach(p => {
        const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 150) { p.vx += dx / d * 0.012; p.vy += dy / d * 0.012; }
        p.vx *= 0.99; p.vy *= 0.99; p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(255,178,77,0.25)';
        ctx.fill();
      });
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j];
          const dx = a.x - b.x, dy = a.y - b.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < 120) {
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(255,178,77,${(1 - d / 120) * (isDark ? 0.65 : 0.28)})`;
            ctx.lineWidth = 0.6; ctx.stroke();
          }
        }
      }
    };
    rafRef.current = requestAnimationFrame(draw);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [theme]);

  return <canvas id="particle-canvas" ref={canvasRef} />;
}

/* ── Nav ── */
function Nav({ theme, toggleTheme, onToggleShader, shaderActive }) {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
      const sections = ['how', 'skills', 'stats'];
      const scrollY = window.scrollY + 120;
      
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el && scrollY >= el.offsetTop && scrollY < el.offsetTop + el.offsetHeight) {
          setActiveSection(section);
          return;
        }
      }
      if (scrollY < 100) setActiveSection('home');
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = useCallback((id) => {
    setMenuOpen(false);
    navigate('/home');
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }, [navigate]);

  return (
    <nav className={`site-nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-logo" onClick={() => navigate('/home')} style={{ cursor: 'pointer' }}>
        &lt; PROVEN <span className="cursor" style={{ color: 'var(--ng)' }}>|</span> &gt;
      </div>

      {/* Desktop nav pills */}
      <div className="nav-center desktop-only">
        <NavLink to="/home" end className={({ isActive }) => isActive ? 'active' : ''}>Home</NavLink>
        <a href="#how" onClick={e => { e.preventDefault(); scrollTo('how'); }} className={activeSection === 'how' ? 'active' : ''}>How It Works</a>
        <a href="#skills" onClick={e => { e.preventDefault(); scrollTo('skills'); }} className={activeSection === 'skills' ? 'active' : ''}>Skills</a>
        <a href="#stats" onClick={e => { e.preventDefault(); scrollTo('stats'); }} className={activeSection === 'stats' ? 'active' : ''}>Stats</a>
      </div>

      <div className="nav-right">
        <button className="theme-toggle" onClick={toggleTheme} title={`Theme: ${theme}`}>
          {theme === 'dark' ? '☀️' : theme === 'light' ? '🌙' : '🖥'}
        </button>
        {onToggleShader && (
          <button className="theme-toggle" onClick={onToggleShader} title="Toggle 3D shader background">
            {shaderActive ? '✦' : '◇'}
          </button>
        )}
        {isAuthenticated() ? (
          <button
            className="nav-cta magnetic-btn"
            style={{ borderColor: 'var(--np)', color: 'var(--np)' }}
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('userType');
              window.location.href = '/';
            }}
            onMouseMove={makeMagnetic}
            onMouseLeave={resetMagnetic}
          >[ LOGOUT ]</button>
        ) : (
          <button
            className="nav-cta magnetic-btn"
            onClick={() => navigate('/home')}
            onMouseMove={makeMagnetic}
            onMouseLeave={resetMagnetic}
          >[ VERIFY NOW ]</button>
        )}

        {/* Hamburger for mobile */}
        <button
          className={`hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <span /><span /><span />
        </button>
      </div>

      {/* Mobile drawer */}
      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
        <NavLink to="/home" end onClick={() => setMenuOpen(false)}>Home</NavLink>
        <a href="#how" onClick={e => { e.preventDefault(); scrollTo('how'); }}>How It Works</a>
        <a href="#skills" onClick={e => { e.preventDefault(); scrollTo('skills'); }}>Skills</a>
        <a href="#stats" onClick={e => { e.preventDefault(); scrollTo('stats'); }}>Stats</a>
      </div>
    </nav>
  );
}

function isAuthenticated() {
  return Boolean(localStorage.getItem('token'));
}

function PublicLanding() {
  return <Navigate to={isAuthenticated() ? '/home' : '/login/user'} replace />;
}

function ProtectedRoute({ children }) {
  return isAuthenticated() ? children : <Navigate to="/login/user" replace />;
}

function PublicRoute({ children }) {
  return isAuthenticated() ? <Navigate to="/home" replace /> : children;
}

/* ── Animated Routes ── */
function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/"             element={<PublicLanding />} />
        <Route path="/home"         element={<ProtectedRoute><PageWrap><Home /></PageWrap></ProtectedRoute>} />
        <Route path="/challenge"    element={<ProtectedRoute><PageWrap><Challenge /></PageWrap></ProtectedRoute>} />
        <Route path="/result"       element={<ProtectedRoute><PageWrap><Result /></PageWrap></ProtectedRoute>} />
        <Route path="/card/:cardId" element={<ProtectedRoute><PageWrap><CardView /></PageWrap></ProtectedRoute>} />
        <Route path="/login/user"   element={<PublicRoute><UserLogin /></PublicRoute>} />
        <Route path="/signup/user"  element={<PublicRoute><UserSignup /></PublicRoute>} />
        <Route path="/login/admin"  element={<PublicRoute><AdminLogin /></PublicRoute>} />
        <Route path="/signup/admin" element={<PublicRoute><AdminSignup /></PublicRoute>} />
      </Routes>
    </AnimatePresence>
  );
}

/* ── Resolve effective theme from stored pref + system ── */
function resolveTheme(pref) {
  if (pref === 'system' || !pref) {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  return pref;
}

/* ── App Root ── */
export default function App() {
  const [themePref, setThemePref] = useState(() => localStorage.getItem('proven-theme') || 'system');
  const [effectiveTheme, setEffectiveTheme] = useState(() => resolveTheme(themePref));
  const [shaderBg, setShaderBg] = useState(false);

  // Apply theme
  useEffect(() => {
    const resolved = resolveTheme(themePref);
    setEffectiveTheme(resolved);
    document.documentElement.setAttribute('data-theme', resolved);
    localStorage.setItem('proven-theme', themePref);
  }, [themePref]);

  // Listen to system preference changes when in 'system' mode
  useEffect(() => {
    if (themePref !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const handler = () => {
      const resolved = mq.matches ? 'light' : 'dark';
      setEffectiveTheme(resolved);
      document.documentElement.setAttribute('data-theme', resolved);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [themePref]);

  const toggleTheme = () => {
    setThemePref(p => p === 'dark' ? 'system' : p === 'system' ? 'light' : 'dark');
  };

  return (
    <BrowserRouter>
      <ToastProvider>
        {shaderBg && <ShaderAnimation />}
        <ParticleCanvas theme={effectiveTheme} />
        <div id="aurora" />
        <CursorGlow />
        <Nav theme={themePref} toggleTheme={toggleTheme} onToggleShader={() => setShaderBg(s => !s)} shaderActive={shaderBg} />
        <ScrollToTop />
        <AnimatedRoutes />
      </ToastProvider>
    </BrowserRouter>
  );
}
