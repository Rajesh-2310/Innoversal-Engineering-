import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FolderGit2, ArrowLeft, Mail, Phone } from 'lucide-react';

export default function ProjectIntake() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        title: '', description: '', problemStatement: '',
        techStack: '', teamSize: 1, githubUrl: '', demoUrl: '',
        email: '', phone: ''
    });

    const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.email || !form.phone) {
            toast.error('Email and phone number are required');
            return;
        }
        setLoading(true);
        try {
            const newProject = {
                title: form.title,
                description: form.description,
                problemStatement: form.problemStatement,
                techStack: form.techStack || '',
                teamSize: form.teamSize || 1,
                githubUrl: form.githubUrl || '',
                demoUrl: form.demoUrl || '',
                status: 'pending', // pending | under_review | approved | rejected
                submittedBy: user.id,
                submitterName: user.name,
                submitterEmail: form.email,
                submitterPhone: form.phone,
                adminNotes: '',
                submittedAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            await addDoc(collection(db, 'projects'), newProject);
            toast.success('Project submitted successfully! 🚀');
            navigate('/projects');
        } catch (err) {
            toast.error(err.message || 'Submission failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page">
            <div className="container">
                <div style={{ maxWidth: 720, margin: '0 auto' }}>
                    <button className="btn btn-secondary btn-sm" style={{ marginBottom: 24 }} onClick={() => navigate('/projects')}>
                        <ArrowLeft size={14} /> Back
                    </button>
                    <div style={{ marginBottom: 32 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                            <FolderGit2 size={28} color="var(--pink)" />
                            <h1 style={{ fontSize: 28 }}>Submit a Project</h1>
                        </div>
                        <p style={{ color: 'var(--text-secondary)' }}>Share your project idea or proposal for review.</p>
                    </div>

                    <div className="card">
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                            {/* Contact Info Section */}
                             <div style={{ padding: '16px', background: 'rgba(var(--purple-rgb), 0.05)', borderRadius: 10, border: '1px solid rgba(var(--purple-rgb), 0.15)', display: 'flex', flexDirection: 'column', gap: 16 }}>
                                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--purple-light)', marginBottom: 4 }}>📬 CONTACT DETAILS</p>
                                <div className="grid-2-col">
                                    <div className="form-group" style={{ margin: 0 }}>
                                        <label>Email Address *</label>
                                        <div style={{ position: 'relative' }}>
                                            <Mail size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                            <input className="form-input" type="email" placeholder="your@email.com"
                                                value={form.email} onChange={set('email')}
                                                style={{ paddingLeft: 36 }} required />
                                        </div>
                                    </div>
                                    <div className="form-group" style={{ margin: 0 }}>
                                        <label>Phone Number *</label>
                                        <div style={{ position: 'relative' }}>
                                            <Phone size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                            <input className="form-input" type="tel" placeholder="+91 98765 43210"
                                                value={form.phone} onChange={set('phone')}
                                                style={{ paddingLeft: 36 }} required />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Project Details */}
                            <div className="form-group">
                                <label>Project Title *</label>
                                <input className="form-input" placeholder="e.g. AI-Powered Study Assistant" value={form.title} onChange={set('title')} required />
                            </div>
                            <div className="form-group">
                                <label>Description *</label>
                                <textarea className="form-textarea" placeholder="Describe your project in detail — what it does, who it's for…" value={form.description} onChange={set('description')} required style={{ minHeight: 120 }} />
                            </div>
                            <div className="form-group">
                                <label>Problem Statement *</label>
                                <textarea className="form-textarea" placeholder="What problem does your project solve?" value={form.problemStatement} onChange={set('problemStatement')} required />
                            </div>
                            <div className="grid-2-col">
                                <div className="form-group">
                                    <label>Tech Stack</label>
                                    <input className="form-input" placeholder="React, Node.js, TensorFlow…" value={form.techStack} onChange={set('techStack')} />
                                </div>
                                <div className="form-group">
                                    <label>Team Size</label>
                                    <input className="form-input" type="number" min={1} max={10} value={form.teamSize} onChange={set('teamSize')} />
                                </div>
                            </div>
                            <div className="grid-2-col">
                                <div className="form-group">
                                    <label>GitHub URL</label>
                                    <input className="form-input" type="url" placeholder="https://github.com/…" value={form.githubUrl} onChange={set('githubUrl')} />
                                </div>
                                <div className="form-group">
                                    <label>Demo URL</label>
                                    <input className="form-input" type="url" placeholder="https://your-demo.com" value={form.demoUrl} onChange={set('demoUrl')} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                                <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                                    {loading ? 'Submitting…' : '🚀 Submit Project'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
