import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Trophy, FolderGit2, Zap, ArrowRight, CheckCircle, Sparkles,
    ChevronDown, Users, Star, Code2, Cpu, Layers, Rocket, Plus, Minus
} from 'lucide-react';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import SmokeCanvas from '../components/SmokeCanvas';

/* ─── Single source of truth (mirrors AdminSettings defaults) ── */
const defaultSettings = {
    heroTitlePart1: 'Build. Compete.',
    heroTitlePart2: 'Innovate Together.',
    heroSubtitle: 'Welcome to the next generation of engineer collaboration. Innoversal Engineering brings together hackathon management, team registration, and project proposals into a single immersive workspace.',
    heroBadgeText: 'Engineering Platform for Builders & Innovators',

    aboutHeading: 'Meet\nInnoversal\nEngineering',
    aboutBody1: "I'm Innoversal Engineering — a unified platform built for the next generation of problem-solvers. We bring together hackathon organizers, engineering teams, and ambitious individuals under one roof.",
    aboutBody2: "Whether you're a student competing in your first hackathon, a team submitting an ambitious project proposal, or an organizer managing large-scale events — Innoversal Engineering is your command center.",
    aboutTags: ['Hackathon Management', 'Project Intake', 'Team Building', 'Admin Controls'],

    platformMetrics: [
        { icon: '🏆', value: '3 Live',    label: 'Active Hackathons',    color: 'var(--green)' },
        { icon: '👥', value: '500+',      label: 'Registered Builders',  color: 'var(--purple-light)' },
        { icon: '📁', value: '24 Active', label: 'Projects in Pipeline', color: 'var(--cyan)' },
        { icon: '⭐', value: '12 Crowned',label: 'Winners This Month',   color: 'var(--amber)' },
    ],

    stats: [
        { value: '10+',  label: 'Hackathons Hosted' },
        { value: '500+', label: 'Active Builders' },
        { value: '200+', label: 'Projects Intake' },
        { value: '50+',  label: 'Winners Crowned' },
    ],

    services: [
        { title: 'Hackathon Management',   desc: 'Full lifecycle event hosting — registration, team formation, submission tracking, judging & prizes.' },
        { title: 'Project Intake Pipeline',desc: 'Submit engineering proposals and monitor each stage: Pending → Review → Approved → Delivered.' },
        { title: 'Team Formation',         desc: 'Smart skill-based matchmaking to assemble balanced, high-performing squads for each competition.' },
        { title: 'Admin Dashboard',        desc: 'Powerful controls for organizers: manage events, review submissions, configure settings live.' },
        { title: 'Multi-Track Events',     desc: 'Host themed tracks — Web Dev, AI/ML, Hardware, Open Innovation — under one unified system.' },
        { title: 'Developer API',          desc: 'Extend Innoversal Engineering with our REST API. Integrate results, webhooks, and custom tools.' },
    ],

    processSteps: [
        { title: 'Create Your Account', desc: 'Sign up for free in under 60 seconds. No credit card needed. Instant access to all platform features, hackathons, and project submission tools from day one.' },
        { title: 'Join a Hackathon',    desc: 'Browse open competitions, register your team, and set your skills. Our smart matchmaking connects you with the right teammates to form a winning squad.' },
        { title: 'Build & Submit',      desc: 'Code your solution during the event window, submit through our integrated pipeline, and track admin evaluation in real-time — from intake through approval to recognition.' },
    ],

    hackathonShowcaseTitle: 'Hackathon\nHub',
    hackathonShowcaseBody: 'Join high-energy competitions that push the boundaries of engineering and innovation. From 24-hour sprints to week-long design challenges — find the event that matches your skill and ambition.',
    hackathonFeatures: [
        'Browse open and upcoming events',
        'Form or join a team in minutes',
        'Submit projects through guided pipeline',
        'Get feedback from industry experts',
    ],

    testimonials: [
        { name: 'Arjun Mehta',  role: 'Final Year CSE, IIT Delhi',   quote: 'Innoversal made it incredibly easy to register for our first hackathon. The team-matching feature helped us build the perfect squad in minutes. We won first place!' },
        { name: 'Priya Sharma', role: 'Software Engineer at Zerodha', quote: 'The project intake pipeline is seamless. I submitted our proposal, watched it move through review stages, and got feedback from industry experts. Exceptional experience.' },
        { name: 'Rahul Nair',   role: 'Open Source Developer',        quote: 'As someone who organizes events, the admin dashboard saves hours of manual work. Everything from registrations to judging is handled in one clean interface.' },
    ],

    faqs: [
        { q: 'How do I register for a hackathon?',       a: 'Create a free account, head to the Hackathons section, select the event you want to join, and click "Register". You can join as an individual and form or join a team before the event begins.' },
        { q: 'Is the platform free to use?',             a: 'Yes — Innoversal Engineering is completely free for participants. Create an account, register for hackathons, submit projects, and track results all at zero cost.' },
        { q: 'How does the project intake pipeline work?',a: 'Submit your engineering proposal through the Project Intake page. Admins review your submission and the status advances through: Pending → Under Review → Approved/Revision. You\'ll see every update in real-time.' },
        { q: 'Can I participate without a team?',        a: 'Absolutely. Register as an individual and use our skill-matching system to find teammates. Alternatively, some hackathons allow solo submissions depending on their track rules.' },
        { q: 'How are winners determined?',              a: 'Each hackathon has its own judging criteria set by the organizers — typically covering innovation, technical depth, execution quality, and presentation. Judges are assigned per event.' },
        { q: 'Where can I track my submission status?',  a: 'Go to your Dashboard after logging in. Every hackathon registration and project submission is listed there with real-time status indicators so you\'re always in the loop.' },
    ],

    ctaHeadline: 'Curious about what \nwe can build together?',
    ctaSubtext: 'Join thousands of developers, designers, and innovators on Innoversal Engineering today — completely free.',

    tabHackathonsTitle: 'Compete In',
    tabHackathonsTitleGlow: 'Top-Tier Hackathons.',
    tabHackathonsDesc: 'Browse and register for ongoing and upcoming events. Form squads, showcase your developer skills, track standings, and submit project submissions to win prizes.',
    tabHackathonsCheck1: 'Real-time Team Formations & Skill Matching',
    tabHackathonsCheck2: 'Direct submissions evaluated by industry experts',
    tabProjectsTitle: 'Streamlined',
    tabProjectsTitleGlow: 'Project Intake.',
    tabProjectsDesc: 'Submit your project concepts and proposals. Track the complete lifecycle in real-time as admins review, evaluate, and provide feedback directly through the pipeline tracker.',

    heroImage:      '/hero_bg_smoke.png',
    aboutImage:     '/about_team_bw.png',
    processImage:   '/process_blueprint.png',
    hackathonImage: '/hackathon_event.png',
};

/* Icon map for services (title → icon) */
const serviceIconMap = {
    'Hackathon Management':   <Trophy size={22} />,
    'Project Intake Pipeline':<FolderGit2 size={22} />,
    'Team Formation':         <Users size={22} />,
    'Admin Dashboard':        <Cpu size={22} />,
    'Multi-Track Events':     <Layers size={22} />,
    'Developer API':          <Code2 size={22} />,
};

/* Process step icons by index */
const processIcons = [<Users size={28} />, <Trophy size={28} />, <Rocket size={28} />];

/* ─── Scroll-reveal hook ────────────────────────────────── */
function useScrollReveal() {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
            { threshold: 0.12 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);
    return { ref, visible };
}

/* ─── Section wrapper with scroll-reveal ───────────────── */
function RevealSection({ children, className = '', style = {}, delay = 0 }) {
    const { ref, visible } = useScrollReveal();
    return (
        <div
            ref={ref}
            className={className}
            style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(48px)',
                transition: `opacity 0.75s ease ${delay}ms, transform 0.75s ease ${delay}ms`,
                ...style,
            }}
        >
            {children}
        </div>
    );
}

/* ─── FAQ Accordion Item ────────────────────────────────── */
function FaqItem({ q, a, index }) {
    const [open, setOpen] = useState(false);
    return (
        <div
            className="faq-item"
            style={{
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                overflow: 'hidden',
            }}
        >
            <button
                onClick={() => setOpen(o => !o)}
                style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '28px 0',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-primary)',
                    fontFamily: 'Plus Jakarta Sans, sans-serif',
                    fontSize: 'clamp(15px, 2vw, 18px)',
                    fontWeight: 500,
                    textAlign: 'left',
                    gap: 16,
                }}
            >
                <span>{q}</span>
                <span style={{
                    flexShrink: 0,
                    width: 32, height: 32,
                    borderRadius: '50%',
                    border: '1px solid rgba(255,255,255,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.3s ease',
                    background: open ? 'rgba(255,255,255,0.08)' : 'transparent',
                }}>
                    {open ? <Minus size={14} /> : <Plus size={14} />}
                </span>
            </button>
            <div style={{
                maxHeight: open ? '300px' : '0',
                overflow: 'hidden',
                transition: 'max-height 0.4s cubic-bezier(0.4,0,0.2,1)',
            }}>
                <p style={{
                    paddingBottom: 28,
                    color: 'var(--text-secondary)',
                    lineHeight: 1.75,
                    fontSize: 15,
                }}>
                    {a}
                </p>
            </div>
        </div>
    );
}

/* ─── Main Component ────────────────────────────────────── */
export default function Home() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('home');
    const [tilt, setTilt] = useState({ x: 0, y: 0 });

    const [settings, setSettings] = useState(defaultSettings);

    // Intro state
    const [introActive, setIntroActive] = useState(false);
    const [introStage, setIntroStage] = useState('sphere');
    const [fadingOut, setFadingOut] = useState(false);

    // Ticker animation state
    const [tickerPaused, setTickerPaused] = useState(false);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const snap = await getDoc(doc(db, 'settings', 'homepage'));
                if (snap.exists()) {
                    const data = snap.data();
                    setSettings(prev => ({ ...prev, ...data }));
                    localStorage.setItem('innoversal_homepage_settings', JSON.stringify({ ...defaultSettings, ...data }));
                } else {
                    const local = localStorage.getItem('innoversal_homepage_settings');
                    if (local) { try { setSettings(prev => ({ ...prev, ...JSON.parse(local) })); } catch (_) {} }
                }
            } catch {
                const local = localStorage.getItem('innoversal_homepage_settings');
                if (local) { try { setSettings(prev => ({ ...prev, ...JSON.parse(local) })); } catch (_) {} }
            }
        };
        fetchSettings();
    }, []);

    useEffect(() => {
        const hasPlayed = sessionStorage.getItem('introPlayed');
        if (!hasPlayed) {
            setIntroActive(true);
            setIntroStage('sphere');
            const autoTimer = setTimeout(() => { triggerLiquidStage(); }, 4500);
            return () => clearTimeout(autoTimer);
        }
    }, []);

    const triggerLiquidStage = () => {
        setIntroStage(prev => {
            if (prev !== 'sphere') return prev;
            setTimeout(() => {
                setIntroStage('float');
                setTimeout(() => {
                    setIntroStage('assemble');
                    setTimeout(() => {
                        setFadingOut(true);
                        sessionStorage.setItem('introPlayed', 'true');
                        setTimeout(() => { setIntroActive(false); setIntroStage('complete'); }, 1500);
                    }, 1600);
                }, 4000);
            }, 1200);
            return 'liquid';
        });
    };

    const handleSkipIntro = () => {
        setFadingOut(true);
        sessionStorage.setItem('introPlayed', 'true');
        setTimeout(() => { setIntroActive(false); setIntroStage('complete'); }, 1000);
    };

    const handleMouseMove = (e) => {
        const card = e.currentTarget;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        setTilt({
            x: ((centerY - y) / centerY) * 8,
            y: ((x - centerX) / centerX) * 8,
        });
    };
    const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

    const renderCardContent = () => {
        switch (activeTab) {
            case 'home':
                return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, textAlign: 'left', width: '100%' }}>
                        {/* Header row */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 100, background: 'rgba(var(--purple-rgb), 0.1)', border: '1px solid rgba(var(--purple-rgb), 0.2)' }}>
                                <Sparkles size={13} color="var(--purple-light)" />
                                <span style={{ fontSize: 12, color: 'var(--purple-light)', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>Platform Overview</span>
                            </div>
                            <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--green)', display: 'inline-block', boxShadow: '0 0 6px var(--green)' }} />
                                All systems live
                            </span>
                        </div>

                        {/* 4-metric mini grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                            {(settings.platformMetrics || defaultSettings.platformMetrics).map(m => (
                                <div key={m.label} style={{ padding: '14px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                                    <div style={{ fontSize: 18, marginBottom: 4 }}>{m.icon}</div>
                                    <div style={{ fontSize: 17, fontWeight: 700, color: m.color, fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{m.value}</div>
                                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{m.label}</div>
                                </div>
                            ))}
                        </div>

                        {/* Quick-access links */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, marginBottom: 2 }}>Quick Access</div>
                            {[
                                { label: 'Browse Open Hackathons', to: '/hackathons', color: 'var(--green)' },
                                { label: user ? 'Submit a Project Proposal' : 'Register & Submit a Project', to: user ? '/projects/submit' : '/register', color: 'var(--cyan)' },
                                { label: user ? 'Go to My Dashboard' : 'Create Free Account', to: user ? '/dashboard' : '/register', color: 'var(--purple-light)' },
                            ].map(link => (
                                <Link
                                    key={link.label}
                                    to={link.to}
                                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', color: 'var(--text-secondary)', fontSize: 14, fontWeight: 500, transition: 'all 0.2s ease', textDecoration: 'none' }}
                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; }}
                                >
                                    <span>{link.label}</span>
                                    <ArrowRight size={14} color={link.color} />
                                </Link>
                            ))}
                        </div>
                    </div>
                );
            case 'hackathons':
                return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, textAlign: 'left' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 100, background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.2)', width: 'fit-content' }}>
                            <Trophy size={14} color="var(--green)" />
                            <span style={{ fontSize: 13, color: 'var(--green)', fontWeight: 600 }}>Active Competition Hub</span>
                        </div>
                        <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 800, lineHeight: 1.2 }}>
                            {settings.tabHackathonsTitle} <br />
                            <span className="gradient-green-cyan">{settings.tabHackathonsTitleGlow}</span>
                        </h2>
                        <p style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{settings.tabHackathonsDesc}</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, background: 'rgba(255,255,255,0.02)', padding: 16, borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.04)' }}>
                            {[settings.tabHackathonsCheck1, settings.tabHackathonsCheck2].map(t => (
                                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
                                    <CheckCircle size={16} color="var(--green)" /> <span>{t}</span>
                                </div>
                            ))}
                        </div>
                        <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
                            <Link to="/hackathons" className="btn btn-shimmer btn-lg" style={{ borderRadius: 100, background: 'linear-gradient(90deg, #10b981, #059669)' }}>
                                Browse Hackathons <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>
                );
            case 'projects':
                return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, textAlign: 'left' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 100, background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.2)', width: 'fit-content' }}>
                            <FolderGit2 size={14} color="var(--cyan)" />
                            <span style={{ fontSize: 13, color: 'var(--cyan)', fontWeight: 600 }}>Proposal Pipeline</span>
                        </div>
                        <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 800, lineHeight: 1.2 }}>
                            {settings.tabProjectsTitle} <br />
                            <span className="gradient-cyan-purple">{settings.tabProjectsTitleGlow}</span>
                        </h2>
                        <p style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{settings.tabProjectsDesc}</p>
                        <div style={{ display: 'flex', gap: 16, background: 'rgba(255,255,255,0.02)', padding: 16, borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.04)', fontSize: 14 }}>
                            {[['PENDING','var(--amber)','Intake Proposal'], ['REVIEW','var(--cyan)','Admin Evaluation'], ['APPROVED','var(--green)','Inception & Build']].map(([s, c, l]) => (
                                <div key={s} style={{ flex: 1, textAlign: 'center', borderRight: s !== 'APPROVED' ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                                    <div style={{ color: c, fontWeight: 'bold' }}>{s}</div>
                                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{l}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
                            <Link to={user ? '/projects/submit' : '/login'} className="btn btn-shimmer btn-lg" style={{ borderRadius: 100, background: 'linear-gradient(90deg, #06b6d4, #0891b2)' }}>
                                Submit Proposal <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>
                );
            default: return null;
        }
    };

    const tickerItems = ['Hackathon Hub', 'Team Formation', 'Project Pipeline', 'Innovation', 'Build & Compete', 'Real Prizes', 'Open to All', 'Engineer Excellence'];

    return (
        <div style={{ position: 'relative', overflowX: 'hidden', minHeight: '100vh', background: 'var(--bg-base)' }}>

            {/* ── Intro Overlay (preserved) ─────────────── */}
            {introActive && (
                <div className={`intro-overlay ${fadingOut ? 'fade-out' : ''}`}>
                    <div className="grid-perspective-container">
                        <div className="grid-perspective-lines" style={{ animationDuration: '10s', opacity: 0.7 }} />
                        <div className="nebula-glow nebula-purple" style={{ opacity: 0.25 }} />
                        <div className="nebula-glow nebula-pink" style={{ opacity: 0.15 }} />
                    </div>
                    {(introStage === 'sphere' || introStage === 'liquid') && (
                        <div className="intro-sphere-wrapper">
                            <div className={`intro-logo-wrapper ${introStage === 'liquid' ? 'liquid-morph' : ''}`} onClick={triggerLiquidStage}>
                                <div className="intro-logo-flipper">
                                    <div className="intro-logo-front"><img src="/logo_icon.png" alt="Innoversal Logo" className="intro-logo-img" /></div>
                                    <div className="intro-logo-back"><img src="/logo_icon.png" alt="Innoversal Logo" className="intro-logo-img" /></div>
                                </div>
                                <h1 className="intro-logo-text">
                                    <span className="text-glow">INNOVERSAL</span>
                                    <span className="text-sub">ENGINEERING</span>
                                </h1>
                            </div>
                            <div className="intro-sphere-base" style={{ transform: 'translateY(110px) rotateX(70deg)' }} />
                            {introStage === 'liquid' && <div className="intro-ripple-wave" style={{ transform: 'translateY(40px)' }} />}
                            {introStage === 'sphere' && (
                                <div style={{ position: 'absolute', bottom: '-120px', color: 'rgba(255,255,255,0.4)', fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', animation: 'pulse 1.5s infinite alternate', whiteSpace: 'nowrap' }}>
                                    Click Logo to Enter
                                </div>
                            )}
                        </div>
                    )}
                    {(introStage === 'float' || introStage === 'assemble') && (
                        <div className="intro-floating-space">
                            <div className={`glass-card float-card-1 ${introStage === 'assemble' ? 'snap-assemble' : ''}`} style={{ padding: '32px' }}>
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 100, background: 'rgba(var(--purple-rgb), 0.1)', border: '1px solid rgba(var(--purple-rgb), 0.15)', marginBottom: 16 }}>
                                    <Sparkles size={12} color="var(--purple-light)" />
                                    <span style={{ fontSize: 11, color: 'var(--purple-light)', fontWeight: 600 }}>Core</span>
                                </div>
                                <h3 style={{ fontSize: 20, marginBottom: 8 }}>Innoversal Eng.</h3>
                                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>Build, compete, and innovate together on a single unified engineering workspace.</p>
                            </div>
                            <div className={`glass-card float-card-2 ${introStage === 'assemble' ? 'snap-assemble' : ''}`} style={{ padding: '32px' }}>
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 100, background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.15)', marginBottom: 16 }}>
                                    <Trophy size={12} color="var(--green)" />
                                    <span style={{ fontSize: 11, color: 'var(--green)', fontWeight: 600 }}>Competition</span>
                                </div>
                                <h3 style={{ fontSize: 20, marginBottom: 8 }}>Hackathon Hub</h3>
                                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>Participate in high-stakes hackathons, build teams, and showcase submissions.</p>
                            </div>
                            <div className={`glass-card float-card-3 ${introStage === 'assemble' ? 'snap-assemble' : ''}`} style={{ padding: '32px' }}>
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 100, background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.15)', marginBottom: 16 }}>
                                    <FolderGit2 size={12} color="var(--cyan)" />
                                    <span style={{ fontSize: 11, color: 'var(--cyan)', fontWeight: 600 }}>Proposals</span>
                                </div>
                                <h3 style={{ fontSize: 20, marginBottom: 8 }}>Project Intake</h3>
                                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>Submit proposals and track review status directly through the pipeline.</p>
                            </div>
                            {introStage === 'float' && (
                                <div style={{ position: 'absolute', bottom: '120px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                                    <div style={{ color: 'var(--purple-light)', fontSize: 13, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', animation: 'pulse 1.5s infinite alternate' }}>Zero-Gravity Synthesis...</div>
                                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Assembling UI components</div>
                                </div>
                            )}
                            {introStage === 'assemble' && (
                                <div style={{ position: 'absolute', bottom: '120px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                                    <div style={{ color: 'var(--cyan)', fontSize: 13, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Magnetizing Grid Layout</div>
                                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Snapping components to space</div>
                                </div>
                            )}
                        </div>
                    )}
                    <button className="btn-skip-intro" onClick={handleSkipIntro}>Skip Intro</button>
                </div>
            )}

            {/* ── Background effects ─────────────────────── */}
            <div className="grid-perspective-container" style={{ opacity: 0.4 }}>
                <div className="grid-perspective-lines" />
                <div className="nebula-glow nebula-purple" />
                <div className="nebula-glow nebula-pink" />
            </div>
            <div className="glow-core-container">
                <div className="glow-core-orb" />
            </div>

            {/* ════════════════════════════════════════════
                  HERO SECTION
            ════════════════════════════════════════════ */}
            <section className="hero-portfolite" style={{ position: 'relative', zIndex: 2 }}>
                {/* Cinematic background image container (WebGL moving smoke simulation) */}
                <SmokeCanvas imageUrl={settings.heroImage || defaultSettings.heroImage} />
                {/* Gradient overlay */}
                <div className="hero-bg-overlay" />

                <div className="container" style={{ position: 'relative', zIndex: 2, paddingTop: 'clamp(80px,12vw,160px)', paddingBottom: 'clamp(80px,10vw,140px)' }}>
                    {/* Badge pill */}
                    <div className="hero-badge-pill">
                        <span className="hero-badge-dot" />
                        {settings.heroBadgeText || defaultSettings.heroBadgeText}
                    </div>

                    {/* Hero headline */}
                    <h1 className="hero-headline">
                        {settings.heroTitlePart1} <br />
                        <span className="hero-headline-accent">{settings.heroTitlePart2}</span>
                    </h1>

                    {/* Subtitle */}
                    <p className="hero-subtitle">
                        {settings.heroSubtitle}
                    </p>

                    {/* CTA buttons */}
                    <div className="hero-cta-row">
                        {!user ? (
                            <Link to="/register" className="hero-btn-primary">
                                Get Started Now
                            </Link>
                        ) : (
                            <Link to="/dashboard" className="hero-btn-primary">
                                Go to Dashboard
                            </Link>
                        )}
                        <Link to="/hackathons" className="hero-btn-secondary">
                            Explore Hackathons
                        </Link>
                    </div>

                    {/* Scroll hint */}
                    <div className="hero-scroll-hint">
                        <span>Scroll down</span>
                        <ChevronDown size={16} />
                        <span>to explore</span>
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════════
                  TICKER / MARQUEE
            ════════════════════════════════════════════ */}
            <div className="ticker-wrapper" style={{ position: 'relative', zIndex: 2 }}>
                <div className="ticker-track" style={{ animationPlayState: tickerPaused ? 'paused' : 'running' }}
                    onMouseEnter={() => setTickerPaused(true)}
                    onMouseLeave={() => setTickerPaused(false)}>
                    {[...tickerItems, ...tickerItems].map((item, i) => (
                        <span key={i} className="ticker-item">
                            <Star size={12} style={{ opacity: 0.4, flexShrink: 0 }} />
                            {item}
                        </span>
                    ))}
                </div>
            </div>

            {/* ════════════════════════════════════════════
                  INTERACTIVE CARD (existing feature, restyled)
            ════════════════════════════════════════════ */}
            <section className="section-pad" style={{ position: 'relative', zIndex: 2 }}>
                <RevealSection>
                    <div className="container">
                        {/* Tabs */}
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 40, flexWrap: 'wrap' }}>
                            {[{ id: 'home', label: 'Platform Home' }, { id: 'hackathons', label: 'Hackathon Hub' }, { id: 'projects', label: 'Project Intake' }].map(tab => (
                                <button
                                    key={tab.id}
                                    className={`carousel-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                                    onClick={() => setActiveTab(tab.id)}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                        {/* 3D Glass Card */}
                        <div
                            className="glass-card home-interactive-card floating-element"
                            onMouseMove={handleMouseMove}
                            onMouseLeave={handleMouseLeave}
                            style={{
                                transform: window.innerWidth > 768 ? `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` : 'none',
                                transition: 'transform 0.15s cubic-bezier(0.25, 0.8, 0.25, 1)',
                            }}
                        >
                            {renderCardContent()}
                        </div>
                    </div>
                </RevealSection>
            </section>

            {/* ════════════════════════════════════════════
                  STATS SECTION (Portfolite style)
            ════════════════════════════════════════════ */}
            <section className="section-divider-top" style={{ position: 'relative', zIndex: 2 }}>
                <RevealSection>
                    <div className="container">
                        <div className="stats-grid-portfolite">
                            {(settings.stats || defaultSettings.stats).map((s, i, arr) => (
                                <div key={s.label} className="stat-portfolite" style={{ borderRight: i < arr.length - 1 ? '1px solid rgba(255,255,255,0.07)' : 'none' }}>
                                    <div className="stat-value-portfolite">{s.value}</div>
                                    <div className="stat-label-portfolite">{s.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </RevealSection>
            </section>

            {/* ════════════════════════════════════════════
                  ABOUT / MEET THE PLATFORM
            ════════════════════════════════════════════ */}
            <section className="section-pad section-divider-top" style={{ position: 'relative', zIndex: 2 }}>
                <div className="container">
                    <div className="about-grid">
                        <RevealSection delay={0}>
                            <div className="about-text-col">
                                <div className="section-badge-pill">
                                    <span className="section-badge-dot" />
                                    About the Platform
                                </div>
                                <h2 className="section-headline">
                                    {(settings.aboutHeading || defaultSettings.aboutHeading).split('\n').map((line, idx) => (
                                        <span key={idx}>{line}<br /></span>
                                    ))}
                                </h2>
                                <p className="section-body">
                                    {settings.aboutBody1}
                                </p>
                                <p className="section-body" style={{ marginTop: 16 }}>
                                    {settings.aboutBody2}
                                </p>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 32 }}>
                                    {(settings.aboutTags || defaultSettings.aboutTags).map(tag => (
                                        <span key={tag} className="about-tag">{tag}</span>
                                    ))}
                                </div>
                            </div>
                        </RevealSection>
                        <RevealSection delay={150}>
                            <div className="about-img-col">
                                <img src={settings.aboutImage || defaultSettings.aboutImage} alt="Innoversal Engineering team" className="about-img" />
                            </div>
                        </RevealSection>
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════════
                  SERVICES GRID
            ════════════════════════════════════════════ */}
            <section className="section-pad section-divider-top" style={{ position: 'relative', zIndex: 2 }}>
                <div className="container">
                    <RevealSection>
                        <div className="section-badge-pill" style={{ marginBottom: 24 }}>
                            <span className="section-badge-dot" />
                            What We Offer
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 56, flexWrap: 'wrap', gap: 20 }}>
                            <h2 className="section-headline" style={{ maxWidth: 460 }}>
                                Everything you need to build &amp; compete.
                            </h2>
                            <Link to="/hackathons" className="hero-btn-secondary" style={{ fontSize: 14, padding: '12px 24px' }}>
                                Explore Platform <ArrowRight size={14} />
                            </Link>
                        </div>
                    </RevealSection>
                    <div className="services-grid">
                        {(settings.services || defaultSettings.services).map((s, i) => (
                            <div key={s.title} className="service-card">
                                <div className="service-card-top">
                                    <div className="service-icon-wrap">
                                        {serviceIconMap[s.title] || <Sparkles size={22} />}
                                    </div>
                                    <span className="service-num">{String(i + 1).padStart(2, '0')}</span>
                                </div>
                                <h3 className="service-title">{s.title}</h3>
                                <p className="service-desc">{s.desc}</p>
                                <span className="service-arrow">
                                    Learn more <ArrowRight size={12} />
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════════
                  PROCESS SECTION (Portfolite style)
            ════════════════════════════════════════════ */}
            <section className="section-pad section-divider-top" style={{ position: 'relative', zIndex: 2 }}>
                <div className="container">
                    <div className="process-layout">
                        {/* Sticky image */}
                        <RevealSection delay={0}>
                            <div className="process-img-col">
                                <img src={settings.processImage || defaultSettings.processImage} alt="How it works" className="process-img" />
                            </div>
                        </RevealSection>
                        {/* Steps */}
                        <div className="process-steps-col">
                            <RevealSection delay={100}>
                                <div className="section-badge-pill" style={{ marginBottom: 24 }}>
                                    <span className="section-badge-dot" />
                                    How It Works
                                </div>
                                <h2 className="section-headline" style={{ marginBottom: 48 }}>
                                    Process
                                </h2>
                            </RevealSection>
                            {(settings.processSteps || defaultSettings.processSteps).map((step, i) => (
                                <RevealSection key={step.title} delay={200 + i * 100}>
                                    <div className="process-step-card">
                                        <div className="process-step-num">{String(i + 1).padStart(2, '0')}</div>
                                        <div className="process-step-icon">
                                            {processIcons[i] || <Rocket size={28} />}
                                        </div>
                                        <h3 className="process-step-title">{step.title}</h3>
                                        <p className="process-step-desc">{step.desc}</p>
                                    </div>
                                </RevealSection>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════════
                  HACKATHON SHOWCASE
            ════════════════════════════════════════════ */}
            <section className="section-pad section-divider-top" style={{ position: 'relative', zIndex: 2 }}>
                <div className="container">
                    <div className="hackathon-showcase-layout">
                        <RevealSection delay={0}>
                            <div className="hackathon-showcase-text">
                                <div className="section-badge-pill" style={{ marginBottom: 24 }}>
                                    <span className="section-badge-dot" />
                                    Competition Hub
                                </div>
                                <h2 className="section-headline">
                                    {(settings.hackathonShowcaseTitle || defaultSettings.hackathonShowcaseTitle).split('\n').map((line, idx) => (
                                        <span key={idx}>{line}<br /></span>
                                    ))}
                                </h2>
                                <p className="section-body" style={{ marginTop: 24 }}>
                                    {settings.hackathonShowcaseBody}
                                </p>
                                <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 16 }}>
                                    {(settings.hackathonFeatures || defaultSettings.hackathonFeatures).map(f => (
                                        <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <CheckCircle size={18} color="var(--green)" />
                                            <span style={{ fontSize: 15, color: 'var(--text-secondary)' }}>{f}</span>
                                        </div>
                                    ))}
                                </div>
                                <div style={{ marginTop: 40 }}>
                                    <Link to="/hackathons" className="hero-btn-primary">
                                        See All Hackathons <ArrowRight size={16} />
                                    </Link>
                                </div>
                            </div>
                        </RevealSection>
                        <RevealSection delay={150}>
                            <div className="hackathon-showcase-img-col">
                                <img src={settings.hackathonImage || defaultSettings.hackathonImage} alt="Hackathon event" className="hackathon-img" />
                                <div className="hackathon-floating-badge">
                                    <Trophy size={20} color="var(--green)" />
                                    <div>
                                        <div style={{ fontSize: 13, fontWeight: 700 }}>Live Events</div>
                                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Register now</div>
                                    </div>
                                </div>
                            </div>
                        </RevealSection>
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════════
                  TESTIMONIALS / REVIEWS
            ════════════════════════════════════════════ */}
            <section className="section-pad section-divider-top" style={{ position: 'relative', zIndex: 2 }}>
                <div className="container">
                    <div className="reviews-layout">
                        <div className="reviews-header-col">
                            <RevealSection delay={0}>
                                <div className="section-badge-pill" style={{ marginBottom: 24 }}>
                                    <span className="section-badge-dot" />
                                    Reviews
                                </div>
                                <h2 className="section-headline">
                                    Community<br />Voices
                                </h2>
                                <p className="section-body" style={{ marginTop: 24 }}>
                                    Real feedback from builders, competitors, and organizers who trust Innoversal Engineering.
                                </p>
                            </RevealSection>
                        </div>
                        <div className="reviews-cards-col">
                            {(settings.testimonials || defaultSettings.testimonials).map((t, i) => (
                                <RevealSection key={t.name} delay={i * 100}>
                                    <div className="review-card">
                                        <div className="review-stars">
                                            {[...Array(5)].map((_, k) => <Star key={k} size={14} fill="var(--amber)" color="var(--amber)" />)}
                                        </div>
                                        <p className="review-quote">"{t.quote}"</p>
                                        <div className="review-author">
                                            <div className="review-author-avatar">{t.name[0]}</div>
                                            <div>
                                                <div className="review-author-name">{t.name}</div>
                                                <div className="review-author-role">{t.role}</div>
                                            </div>
                                        </div>
                                    </div>
                                </RevealSection>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════════
                  FAQ SECTION
            ════════════════════════════════════════════ */}
            <section className="section-pad section-divider-top" style={{ position: 'relative', zIndex: 2 }}>
                <div className="container">
                    <div className="faq-layout">
                        <RevealSection delay={0}>
                            <div className="faq-header-col">
                                <div className="section-badge-pill" style={{ marginBottom: 24 }}>
                                    <span className="section-badge-dot" />
                                    FAQ's
                                </div>
                                <h2 className="section-headline">Answers</h2>
                                <p className="section-body" style={{ marginTop: 24 }}>
                                    Find answers to common questions about the platform, registration process, hackathons, and project intake.
                                </p>
                            </div>
                        </RevealSection>
                        <RevealSection delay={150} style={{ flex: 1 }}>
                            <div className="faq-list">
                                {(settings.faqs || defaultSettings.faqs).map((faq, i) => (
                                    <FaqItem key={i} q={faq.q} a={faq.a} index={i} />
                                ))}
                            </div>
                        </RevealSection>
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════════
                  FINAL CTA
            ════════════════════════════════════════════ */}
            {!user && (
                <section className="section-pad section-divider-top" style={{ position: 'relative', zIndex: 2 }}>
                    <RevealSection>
                        <div className="container">
                            <div className="cta-final-card">
                                <div className="cta-final-bg" />
                                <div className="section-badge-pill" style={{ marginBottom: 32 }}>
                                    <span className="section-badge-dot" />
                                    Join the Community
                                </div>
                                <h2 className="cta-final-headline">
                                    {(settings.ctaHeadline || defaultSettings.ctaHeadline).split('\n').map((line, idx) => (
                                        <span key={idx}>{line}<br /></span>
                                    ))}
                                </h2>
                                <p className="cta-final-sub">
                                    {settings.ctaSubtext}
                                </p>
                                <div className="cta-final-checks">
                                    {['Free to join', 'No credit card required', 'Instant access'].map(t => (
                                        <span key={t} className="cta-check-item">
                                            <CheckCircle size={16} color="var(--green)" /> {t}
                                        </span>
                                    ))}
                                </div>
                                <div className="cta-final-btns">
                                    <Link to="/register" className="hero-btn-primary" style={{ fontSize: 16, padding: '16px 40px' }}>
                                        Create Free Account <ArrowRight size={18} />
                                    </Link>
                                    <Link to="/hackathons" className="hero-btn-secondary" style={{ fontSize: 16, padding: '15px 40px' }}>
                                        Explore Events
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </RevealSection>
                </section>
            )}

            {/* ── Footer ────────────────────────────────── */}
            <footer className="home-footer" style={{ position: 'relative', zIndex: 2 }}>
                <div className="container">
                    <div className="footer-inner">
                        <div className="footer-brand">
                            <img src="/logo_icon.png" alt="Innoversal Logo" style={{ width: 28, height: 28, objectFit: 'contain' }} />
                            <span className="footer-brand-name">Innoversal Engineering</span>
                        </div>
                        <div className="footer-links">
                            <Link to="/hackathons">Hackathons</Link>
                            <Link to="/register">Register</Link>
                            <Link to="/login">Login</Link>
                        </div>
                        <p className="footer-copy">© 2026 Innoversal Engineering. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
