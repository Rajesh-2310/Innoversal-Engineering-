import { useState, useEffect, useRef } from 'react';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { compressImage } from '../lib/imageUtils';
import toast from 'react-hot-toast';
import {
    ArrowLeft, Save, Upload, Image, Type, Star, BarChart2,
    Settings, MessageSquare, HelpCircle, Layers, CheckCircle,
    Trash2, Plus, ChevronDown, ChevronUp, Eye, EyeOff, Loader
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/* ── Default values (mirrors Home.jsx defaults) ─────────── */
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
        { icon: '🏆', value: '3 Live', label: 'Active Hackathons', color: 'var(--green)' },
        { icon: '👥', value: '500+', label: 'Registered Builders', color: 'var(--purple-light)' },
        { icon: '📁', value: '24 Active', label: 'Projects in Pipeline', color: 'var(--cyan)' },
        { icon: '⭐', value: '12 Crowned', label: 'Winners This Month', color: 'var(--amber)' },
    ],

    stats: [
        { value: '10+', label: 'Hackathons Hosted' },
        { value: '500+', label: 'Active Builders' },
        { value: '200+', label: 'Projects Intake' },
        { value: '50+', label: 'Winners Crowned' },
    ],

    services: [
        { title: 'Hackathon Management', desc: 'Full lifecycle event hosting — registration, team formation, submission tracking, judging & prizes.' },
        { title: 'Project Intake Pipeline', desc: 'Submit engineering proposals and monitor each stage: Pending → Review → Approved → Delivered.' },
        { title: 'Team Formation', desc: 'Smart skill-based matchmaking to assemble balanced, high-performing squads for each competition.' },
        { title: 'Admin Dashboard', desc: 'Powerful controls for organizers: manage events, review submissions, configure settings live.' },
        { title: 'Multi-Track Events', desc: 'Host themed tracks — Web Dev, AI/ML, Hardware, Open Innovation — under one unified system.' },
        { title: 'Developer API', desc: 'Extend Innoversal Engineering with our REST API. Integrate results, webhooks, and custom tools.' },
    ],

    processSteps: [
        { title: 'Create Your Account', desc: 'Sign up for free in under 60 seconds. No credit card needed. Instant access to all platform features, hackathons, and project submission tools from day one.' },
        { title: 'Join a Hackathon', desc: 'Browse open competitions, register your team, and set your skills. Our smart matchmaking connects you with the right teammates to form a winning squad.' },
        { title: 'Build & Submit', desc: 'Code your solution during the event window, submit through our integrated pipeline, and track admin evaluation in real-time — from intake through approval to recognition.' },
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
        { name: 'Arjun Mehta', role: 'Final Year CSE, IIT Delhi', quote: 'Innoversal made it incredibly easy to register for our first hackathon. The team-matching feature helped us build the perfect squad in minutes. We won first place!' },
        { name: 'Priya Sharma', role: 'Software Engineer at Zerodha', quote: 'The project intake pipeline is seamless. I submitted our proposal, watched it move through review stages, and got feedback from industry experts. Exceptional experience.' },
        { name: 'Rahul Nair', role: 'Open Source Developer', quote: 'As someone who organizes events, the admin dashboard saves hours of manual work. Everything from registrations to judging is handled in one clean interface.' },
    ],

    faqs: [
        { q: 'How do I register for a hackathon?', a: 'Create a free account, head to the Hackathons section, select the event you want to join, and click "Register". You can join as an individual and form or join a team before the event begins.' },
        { q: 'Is the platform free to use?', a: 'Yes — Innoversal Engineering is completely free for participants. Create an account, register for hackathons, submit projects, and track results all at zero cost.' },
        { q: 'How does the project intake pipeline work?', a: 'Submit your engineering proposal through the Project Intake page. Admins review your submission and the status advances through: Pending → Under Review → Approved/Revision. You\'ll see every update in real-time.' },
        { q: 'Can I participate without a team?', a: 'Absolutely. Register as an individual and use our skill-matching system to find teammates. Alternatively, some hackathons allow solo submissions depending on their track rules.' },
        { q: 'How are winners determined?', a: 'Each hackathon has its own judging criteria set by the organizers — typically covering innovation, technical depth, execution quality, and presentation. Judges are assigned per event.' },
        { q: 'Where can I track my submission status?', a: 'Go to your Dashboard after logging in. Every hackathon registration and project submission is listed there with real-time status indicators so you\'re always in the loop.' },
    ],

    ctaHeadline: 'Curious about what \nwe can build together?',
    ctaSubtext: 'Join thousands of developers, designers, and innovators on Innoversal Engineering today — completely free.',

    // Tab settings
    tabHackathonsTitle: 'Compete In',
    tabHackathonsTitleGlow: 'Top-Tier Hackathons.',
    tabHackathonsDesc: 'Browse and register for ongoing and upcoming events. Form squads, showcase your developer skills, track standings, and submit project submissions to win prizes.',
    tabHackathonsCheck1: 'Real-time Team Formations & Skill Matching',
    tabHackathonsCheck2: 'Direct submissions evaluated by industry experts',
    tabProjectsTitle: 'Streamlined',
    tabProjectsTitleGlow: 'Project Intake.',
    tabProjectsDesc: 'Submit your project concepts and proposals. Track the complete lifecycle in real-time as admins review, evaluate, and provide feedback directly through the pipeline tracker.',

    // Images (base64 or URL)
    heroImage: '/hero_bg_smoke.png',
    aboutImage: '/about_team_bw.png',
    processImage: '/process_blueprint.png',
    hackathonImage: '/hackathon_event.png',
};

/* ── Reusable section panel ─────────────────────────────── */
function SectionPanel({ id, title, icon: Icon, color = 'var(--purple-light)', children, defaultOpen = false }) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden' }}>
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: 12,
                    padding: '20px 24px', background: 'none', border: 'none', cursor: 'pointer',
                    textAlign: 'left', borderBottom: open ? '1px solid var(--border)' : 'none',
                }}
            >
                <div style={{
                    width: 36, height: 36, borderRadius: 10,
                    background: `rgba(${color === 'var(--purple-light)' ? 'var(--purple-rgb)' : '255,255,255'}, 0.08)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color, flexShrink: 0,
                }}>
                    <Icon size={18} />
                </div>
                <span style={{ flex: 1, fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>{title}</span>
                {open ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
            </button>
            {open && (
                <div style={{ padding: '24px' }}>
                    {children}
                </div>
            )}
        </div>
    );
}

/* ── Image upload field ─────────────────────────────────── */
function ImageUploadField({ label, value, onUpload, uploading, fieldKey }) {
    const inputRef = useRef(null);
    const handleFile = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        onUpload(fieldKey, file);
    };
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <label style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</label>
            <div style={{
                border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden',
                background: 'var(--bg-surface)',
            }}>
                {/* Preview */}
                <div style={{ position: 'relative', height: 140, background: 'rgba(0,0,0,0.3)' }}>
                    {value ? (
                        <img src={value} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }} />
                    ) : (
                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8, color: 'var(--text-muted)' }}>
                            <Image size={28} />
                            <span style={{ fontSize: 12 }}>No image set</span>
                        </div>
                    )}
                    {uploading === fieldKey && (
                        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Loader size={24} color="var(--purple-light)" style={{ animation: 'spin 1s linear infinite' }} />
                        </div>
                    )}
                </div>
                {/* Upload button */}
                <div style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button type="button" onClick={() => inputRef.current?.click()}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8, background: 'rgba(var(--purple-rgb),0.1)', border: '1px solid rgba(var(--purple-rgb),0.2)', color: 'var(--purple-light)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                        <Upload size={13} /> Upload New
                    </button>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>JPG/PNG, auto-compressed to fit Firestore</span>
                    <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
                </div>
            </div>
        </div>
    );
}

/* ── Inline text input helper ───────────────────────────── */
function Field({ label, value, onChange, textarea = false, rows = 3, placeholder = '' }) {
    return (
        <div className="form-group" style={{ margin: 0 }}>
            <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</label>
            {textarea
                ? <textarea className="form-textarea" rows={rows} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ minHeight: rows * 24 }} />
                : <input className="form-input" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
            }
        </div>
    );
}

/* ════════════════════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════════════════════ */
export default function AdminSettings() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(null); // which field is uploading
    const [settings, setSettings] = useState(defaultSettings);

    /* ── Load from Firestore ──────────────────────────── */
    useEffect(() => {
        const load = async () => {
            try {
                const snap = await getDoc(doc(db, 'settings', 'homepage'));
                if (snap.exists()) {
                    const data = snap.data();
                    // Merge deeply with defaults so new fields always exist
                    setSettings(prev => ({ ...prev, ...data }));
                    localStorage.setItem('innoversal_homepage_settings', JSON.stringify({ ...defaultSettings, ...data }));
                } else {
                    const local = localStorage.getItem('innoversal_homepage_settings');
                    if (local) setSettings(prev => ({ ...prev, ...JSON.parse(local) }));
                }
            } catch {
                const local = localStorage.getItem('innoversal_homepage_settings');
                if (local) { try { setSettings(prev => ({ ...prev, ...JSON.parse(local) })); } catch (_) {} }
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    /* ── Image upload handler ─────────────────────────── */
    const handleImageUpload = async (fieldKey, file) => {
        setUploading(fieldKey);
        try {
            const dataUrl = await compressImage(file);
            setSettings(prev => ({ ...prev, [fieldKey]: dataUrl }));
            toast.success('Image ready — save settings to apply.');
        } catch (err) {
            toast.error(err.message || 'Image upload failed.');
        } finally {
            setUploading(null);
        }
    };

    /* ── Generic field updater ────────────────────────── */
    const set = (field, value) => setSettings(prev => ({ ...prev, [field]: value }));

    /* ── Array item updaters ──────────────────────────── */
    const updateArrayItem = (field, index, updater) =>
        setSettings(prev => ({
            ...prev,
            [field]: prev[field].map((item, i) => i === index ? updater(item) : item)
        }));

    const addArrayItem = (field, template) =>
        setSettings(prev => ({ ...prev, [field]: [...prev[field], template] }));

    const removeArrayItem = (field, index) =>
        setSettings(prev => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }));

    /* ── Save to Firestore ────────────────────────────── */
    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await setDoc(doc(db, 'settings', 'homepage'), settings);
            localStorage.setItem('innoversal_homepage_settings', JSON.stringify(settings));
            toast.success('Home page updated successfully! 🎉');
        } catch (err) {
            try {
                localStorage.setItem('innoversal_homepage_settings', JSON.stringify(settings));
                toast.success('Saved locally (Firestore offline)');
            } catch {
                toast.error('Failed to save settings.');
            }
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

    return (
        <div className="page">
            <div className="container" style={{ maxWidth: 900 }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32, paddingTop: 24 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => navigate('/dashboard')}>
                        <ArrowLeft size={14} /> Back
                    </button>
                    <div style={{ flex: 1 }}>
                        <h1 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 'clamp(22px,3vw,30px)', fontWeight: 700, margin: 0 }}>
                            🏠 Home Page Editor
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: '4px 0 0' }}>
                            Edit every section visible on the public homepage — text, images, stats, FAQs, and more.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => window.open('/', '_blank')}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'var(--text-secondary)', fontSize: 13, cursor: 'pointer' }}
                    >
                        <Eye size={14} /> Preview
                    </button>
                </div>

                <form onSubmit={handleSave}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                        {/* ═══ HERO SECTION ═══════════════════════════ */}
                        <SectionPanel id="hero" title="Hero Section" icon={Type} defaultOpen={true}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                <Field label="Badge Pill Text" value={settings.heroBadgeText} onChange={v => set('heroBadgeText', v)} placeholder="Engineering Platform for Builders & Innovators" />
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                    <Field label="Headline — Line 1 (white)" value={settings.heroTitlePart1} onChange={v => set('heroTitlePart1', v)} />
                                    <Field label="Headline — Line 2 (gradient accent)" value={settings.heroTitlePart2} onChange={v => set('heroTitlePart2', v)} />
                                </div>
                                <Field label="Subtitle / Description" value={settings.heroSubtitle} onChange={v => set('heroSubtitle', v)} textarea rows={3} />
                                <ImageUploadField label="Hero Background Image" value={settings.heroImage} onUpload={handleImageUpload} uploading={uploading} fieldKey="heroImage" />
                            </div>
                        </SectionPanel>

                        {/* ═══ PLATFORM OVERVIEW CARD ══════════════════ */}
                        <SectionPanel id="platform" title="Platform Overview Card (Metrics)" icon={BarChart2} color="var(--cyan)">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>These 4 metrics appear in the "Platform Home" interactive tab card.</p>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                                    {settings.platformMetrics.map((m, i) => (
                                        <div key={i} style={{ padding: 16, background: 'var(--bg-surface)', borderRadius: 12, border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                                            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Metric {i + 1} {m.icon}</div>
                                            <Field label="Value (e.g. 3 Live)" value={m.value} onChange={v => updateArrayItem('platformMetrics', i, item => ({ ...item, value: v }))} />
                                            <Field label="Label" value={m.label} onChange={v => updateArrayItem('platformMetrics', i, item => ({ ...item, label: v }))} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </SectionPanel>

                        {/* ═══ STATS COUNTERS ══════════════════════════ */}
                        <SectionPanel id="stats" title="Stats Counters (Big Numbers)" icon={BarChart2} color="var(--green)">
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                                {settings.stats.map((s, i) => (
                                    <div key={i} style={{ padding: 16, background: 'var(--bg-surface)', borderRadius: 12, border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                                        <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Stat #{i + 1}</div>
                                        <Field label="Value (e.g. 10+)" value={s.value} onChange={v => updateArrayItem('stats', i, item => ({ ...item, value: v }))} />
                                        <Field label="Label" value={s.label} onChange={v => updateArrayItem('stats', i, item => ({ ...item, label: v }))} />
                                    </div>
                                ))}
                            </div>
                        </SectionPanel>

                        {/* ═══ ABOUT SECTION ════════════════════════════ */}
                        <SectionPanel id="about" title="About Section" icon={Settings} color="var(--amber)">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                <Field label="Section Heading (use \\n for line break)" value={settings.aboutHeading} onChange={v => set('aboutHeading', v)} textarea rows={3} />
                                <Field label="Body Paragraph 1" value={settings.aboutBody1} onChange={v => set('aboutBody1', v)} textarea rows={3} />
                                <Field label="Body Paragraph 2" value={settings.aboutBody2} onChange={v => set('aboutBody2', v)} textarea rows={3} />
                                <div>
                                    <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 8 }}>Tag Pills (comma-separated)</label>
                                    <input
                                        className="form-input"
                                        value={settings.aboutTags.join(', ')}
                                        onChange={e => set('aboutTags', e.target.value.split(',').map(t => t.trim()).filter(Boolean))}
                                        placeholder="Hackathon Management, Project Intake, ..."
                                    />
                                </div>
                                <ImageUploadField label="About Section Photo" value={settings.aboutImage} onUpload={handleImageUpload} uploading={uploading} fieldKey="aboutImage" />
                            </div>
                        </SectionPanel>

                        {/* ═══ SERVICES GRID ════════════════════════════ */}
                        <SectionPanel id="services" title="Services Grid (6 Cards)" icon={Layers} color="var(--purple-light)">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {settings.services.map((s, i) => (
                                    <div key={i} style={{ padding: 16, background: 'var(--bg-surface)', borderRadius: 12, border: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                                        <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(var(--purple-rgb),0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--purple-light)', fontSize: 12, fontWeight: 700, flexShrink: 0, marginTop: 4 }}>{String(i + 1).padStart(2, '0')}</div>
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                            <Field label="Card Title" value={s.title} onChange={v => updateArrayItem('services', i, item => ({ ...item, title: v }))} />
                                            <Field label="Card Description" value={s.desc} onChange={v => updateArrayItem('services', i, item => ({ ...item, desc: v }))} textarea rows={2} />
                                        </div>
                                        <button type="button" onClick={() => removeArrayItem('services', i)}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, flexShrink: 0, marginTop: 4 }}>
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                ))}
                                {settings.services.length < 6 && (
                                    <button type="button" onClick={() => addArrayItem('services', { title: 'New Service', desc: 'Description here.' })}
                                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, background: 'rgba(var(--purple-rgb),0.05)', border: '1px dashed rgba(var(--purple-rgb),0.2)', color: 'var(--purple-light)', fontSize: 13, cursor: 'pointer' }}>
                                        <Plus size={14} /> Add Service Card
                                    </button>
                                )}
                            </div>
                        </SectionPanel>

                        {/* ═══ PROCESS STEPS ════════════════════════════ */}
                        <SectionPanel id="process" title="How It Works (Process Steps)" icon={CheckCircle} color="var(--cyan)">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {settings.processSteps.map((step, i) => (
                                    <div key={i} style={{ padding: 16, background: 'var(--bg-surface)', borderRadius: 12, border: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                                        <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(34,211,238,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--cyan)', fontWeight: 700, fontSize: 13, flexShrink: 0, marginTop: 4 }}>
                                            {String(i + 1).padStart(2, '0')}
                                        </div>
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                            <Field label="Step Title" value={step.title} onChange={v => updateArrayItem('processSteps', i, item => ({ ...item, title: v }))} />
                                            <Field label="Step Description" value={step.desc} onChange={v => updateArrayItem('processSteps', i, item => ({ ...item, desc: v }))} textarea rows={3} />
                                        </div>
                                        <button type="button" onClick={() => removeArrayItem('processSteps', i)}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, flexShrink: 0, marginTop: 4 }}>
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                ))}
                                <button type="button" onClick={() => addArrayItem('processSteps', { title: 'New Step', desc: 'Description here.' })}
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, background: 'rgba(34,211,238,0.05)', border: '1px dashed rgba(34,211,238,0.2)', color: 'var(--cyan)', fontSize: 13, cursor: 'pointer' }}>
                                    <Plus size={14} /> Add Step
                                </button>
                                <ImageUploadField label="Process Section Image (left side)" value={settings.processImage} onUpload={handleImageUpload} uploading={uploading} fieldKey="processImage" />
                            </div>
                        </SectionPanel>

                        {/* ═══ HACKATHON SHOWCASE ══════════════════════ */}
                        <SectionPanel id="hackathon" title="Hackathon Showcase Section" icon={Star} color="var(--green)">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                <Field label="Section Heading (use \\n for line break)" value={settings.hackathonShowcaseTitle} onChange={v => set('hackathonShowcaseTitle', v)} textarea rows={2} />
                                <Field label="Body Text" value={settings.hackathonShowcaseBody} onChange={v => set('hackathonShowcaseBody', v)} textarea rows={3} />
                                <div>
                                    <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 8 }}>Feature Checklist (one per line)</label>
                                    <textarea
                                        className="form-textarea"
                                        rows={4}
                                        value={settings.hackathonFeatures.join('\n')}
                                        onChange={e => set('hackathonFeatures', e.target.value.split('\n').filter(Boolean))}
                                    />
                                </div>
                                <ImageUploadField label="Hackathon Showcase Image" value={settings.hackathonImage} onUpload={handleImageUpload} uploading={uploading} fieldKey="hackathonImage" />
                            </div>
                        </SectionPanel>

                        {/* ═══ TESTIMONIALS ════════════════════════════ */}
                        <SectionPanel id="testimonials" title="Community Reviews / Testimonials" icon={MessageSquare} color="var(--amber)">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {settings.testimonials.map((t, i) => (
                                    <div key={i} style={{ padding: 16, background: 'var(--bg-surface)', borderRadius: 12, border: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                                <Field label="Name" value={t.name} onChange={v => updateArrayItem('testimonials', i, item => ({ ...item, name: v }))} />
                                                <Field label="Role / Title" value={t.role} onChange={v => updateArrayItem('testimonials', i, item => ({ ...item, role: v }))} />
                                            </div>
                                            <Field label="Quote" value={t.quote} onChange={v => updateArrayItem('testimonials', i, item => ({ ...item, quote: v }))} textarea rows={3} />
                                        </div>
                                        <button type="button" onClick={() => removeArrayItem('testimonials', i)}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, flexShrink: 0, marginTop: 4 }}>
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                ))}
                                <button type="button" onClick={() => addArrayItem('testimonials', { name: 'New Person', role: 'Role', quote: 'Amazing experience...' })}
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, background: 'rgba(245,158,11,0.05)', border: '1px dashed rgba(245,158,11,0.2)', color: 'var(--amber)', fontSize: 13, cursor: 'pointer' }}>
                                    <Plus size={14} /> Add Testimonial
                                </button>
                            </div>
                        </SectionPanel>

                        {/* ═══ FAQ ══════════════════════════════════════ */}
                        <SectionPanel id="faq" title="FAQ / Answers Section" icon={HelpCircle} color="var(--pink)">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {settings.faqs.map((faq, i) => (
                                    <div key={i} style={{ padding: 16, background: 'var(--bg-surface)', borderRadius: 12, border: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                            <Field label={`Question ${i + 1}`} value={faq.q} onChange={v => updateArrayItem('faqs', i, item => ({ ...item, q: v }))} />
                                            <Field label="Answer" value={faq.a} onChange={v => updateArrayItem('faqs', i, item => ({ ...item, a: v }))} textarea rows={3} />
                                        </div>
                                        <button type="button" onClick={() => removeArrayItem('faqs', i)}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, flexShrink: 0, marginTop: 4 }}>
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                ))}
                                <button type="button" onClick={() => addArrayItem('faqs', { q: 'New Question?', a: 'Answer here.' })}
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, background: 'rgba(236,72,153,0.05)', border: '1px dashed rgba(236,72,153,0.2)', color: 'var(--pink)', fontSize: 13, cursor: 'pointer' }}>
                                    <Plus size={14} /> Add FAQ
                                </button>
                            </div>
                        </SectionPanel>

                        {/* ═══ CTA SECTION ══════════════════════════════ */}
                        <SectionPanel id="cta" title="Final CTA Section" icon={Star} color="var(--green)">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <Field label="CTA Headline (use \\n for line break)" value={settings.ctaHeadline} onChange={v => set('ctaHeadline', v)} textarea rows={2} />
                                <Field label="CTA Subtext" value={settings.ctaSubtext} onChange={v => set('ctaSubtext', v)} textarea rows={2} />
                            </div>
                        </SectionPanel>

                        {/* ═══ INTERACTIVE TABS ════════════════════════ */}
                        <SectionPanel id="tabs" title="Interactive Card Tabs (Hackathon / Project)" icon={Layers} color="var(--cyan)">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                                <div>
                                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>Hackathon Hub tab content:</p>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                            <Field label="Headline (regular)" value={settings.tabHackathonsTitle} onChange={v => set('tabHackathonsTitle', v)} />
                                            <Field label="Headline (glow / green)" value={settings.tabHackathonsTitleGlow} onChange={v => set('tabHackathonsTitleGlow', v)} />
                                        </div>
                                        <Field label="Description" value={settings.tabHackathonsDesc} onChange={v => set('tabHackathonsDesc', v)} textarea rows={2} />
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                            <Field label="Checklist Point 1" value={settings.tabHackathonsCheck1} onChange={v => set('tabHackathonsCheck1', v)} />
                                            <Field label="Checklist Point 2" value={settings.tabHackathonsCheck2} onChange={v => set('tabHackathonsCheck2', v)} />
                                        </div>
                                    </div>
                                </div>
                                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>Project Intake tab content:</p>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                            <Field label="Headline (regular)" value={settings.tabProjectsTitle} onChange={v => set('tabProjectsTitle', v)} />
                                            <Field label="Headline (glow / cyan)" value={settings.tabProjectsTitleGlow} onChange={v => set('tabProjectsTitleGlow', v)} />
                                        </div>
                                        <Field label="Description" value={settings.tabProjectsDesc} onChange={v => set('tabProjectsDesc', v)} textarea rows={2} />
                                    </div>
                                </div>
                            </div>
                        </SectionPanel>

                        {/* ── Save bar ───────────────────────────────── */}
                        <div style={{
                            position: 'sticky', bottom: 24, zIndex: 10,
                            background: 'rgba(5,5,7,0.92)', backdropFilter: 'blur(20px)',
                            border: '1px solid var(--border)', borderRadius: 16,
                            padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 16,
                        }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>Ready to publish?</div>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Changes will reflect on the live home page instantly.</div>
                            </div>
                            <button type="button" onClick={() => window.open('/', '_blank')}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 18px', borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'var(--text-secondary)', fontSize: 13, cursor: 'pointer' }}>
                                <Eye size={14} /> Preview
                            </button>
                            <button type="submit" className="btn btn-primary btn-lg" disabled={saving} style={{ minWidth: 160 }}>
                                {saving
                                    ? <><Loader size={14} style={{ animation: 'spin 1s linear infinite' }} /> Saving…</>
                                    : <><Save size={14} /> Save & Publish</>
                                }
                            </button>
                        </div>

                    </div>
                </form>
            </div>
        </div>
    );
}
