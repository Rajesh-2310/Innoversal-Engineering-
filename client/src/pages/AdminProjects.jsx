import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { FolderGit2, Github, ExternalLink, Phone, Mail } from 'lucide-react';

const STATUSES = ['pending', 'under_review', 'approved', 'rejected'];
const badgeMap = { pending: 'badge-amber', under_review: 'badge-cyan', approved: 'badge-green', rejected: 'badge-red' };
const labelMap = { pending: 'Pending', under_review: 'Under Review', approved: 'Approved', rejected: 'Rejected' };

export default function AdminProjects() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [notes, setNotes] = useState({});
    const [updating, setUpdating] = useState({});

    useEffect(() => {
        const loadProjects = async () => {
            try {
                const snap = await getDocs(collection(db, 'projects'));
                setProjects(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            } catch (err) {
                console.error("Error loading admin projects: ", err);
            } finally {
                setLoading(false);
            }
        };
        loadProjects();
    }, []);

    const handleStatusUpdate = async (id, status) => {
        setUpdating(prev => ({ ...prev, [id]: true }));
        try {
            const docRef = doc(db, 'projects', id);
            const updateData = {
                status,
                adminNotes: notes[id] ?? '',
                updatedAt: new Date().toISOString()
            };
            await updateDoc(docRef, updateData);
            setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updateData } : p));
            toast.success(`Status updated to "${labelMap[status]}"`);
        } catch (err) {
            toast.error(err.message || 'Update failed');
        } finally { setUpdating(prev => ({ ...prev, [id]: false })); }
    };

    const filtered = filter === 'all' ? projects : projects.filter(p => p.status === filter);

    return (
        <div className="page">
            <div className="container">
                <div className="section-header">
                    <div><h2>📁 Review Projects</h2><p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>Evaluate and update project submission statuses</p></div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {['all', ...STATUSES].map(s => (
                            <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter(s)}>
                                {s === 'all' ? 'All' : labelMap[s]}
                                {s !== 'all' && <span style={{ marginLeft: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 10, padding: '0 6px', fontSize: 11 }}>
                                    {projects.filter(p => p.status === s).length}
                                </span>}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? <div className="spinner-wrapper"><div className="spinner"></div></div> :
                    filtered.length === 0 ? (
                        <div className="empty-state"><FolderGit2 size={48} /><h3 style={{ marginTop: 16 }}>No projects found</h3></div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                            {filtered.map(p => (
                                <div key={p.id} className="card">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                                                <h3 style={{ fontSize: 18 }}>{p.title}</h3>
                                                <span className={`badge ${badgeMap[p.status]}`}>{labelMap[p.status]}</span>
                                            </div>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', marginTop: 4 }}>
                                                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                                                    By <strong>{p.submitterName}</strong>
                                                </span>
                                                <span style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                                                    <Mail size={13} color="var(--purple-light)" /> {p.submitterEmail}
                                                </span>
                                                {p.submitterPhone && (
                                                    <span style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <Phone size={13} color="var(--cyan)" /> {p.submitterPhone}
                                                    </span>
                                                )}
                                                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                                                    {new Date(p.submittedAt).toLocaleDateString()}{p.teamSize > 1 && ` · Team of ${p.teamSize}`}
                                                </span>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm"><Github size={13} /></a>}
                                            {p.demoUrl && <a href={p.demoUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm"><ExternalLink size={13} /></a>}
                                        </div>
                                    </div>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 12, lineHeight: 1.6 }}>{p.description}</p>
                                    <div style={{ padding: 12, background: 'var(--bg-surface)', borderRadius: 8, border: '1px solid var(--border)', marginBottom: 16 }}>
                                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>PROBLEM STATEMENT</p>
                                        <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{p.problemStatement}</p>
                                    </div>
                                    {p.techStack && <p style={{ fontSize: 13, color: 'var(--purple-light)', marginBottom: 16 }}>🛠 {p.techStack}</p>}

                                    {/* Admin controls */}
                                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                                        <div className="form-group">
                                            <label>Admin Notes</label>
                                            <textarea className="form-textarea" style={{ minHeight: 64 }} placeholder="Optional feedback for the submitter…"
                                                value={notes[p.id] ?? (p.adminNotes || '')}
                                                onChange={e => setNotes(prev => ({ ...prev, [p.id]: e.target.value }))} />
                                        </div>
                                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                            {STATUSES.filter(s => s !== p.status).map(s => (
                                                <button key={s} className={`btn btn-sm ${s === 'approved' ? 'btn-primary' : s === 'rejected' ? 'btn-danger' : 'btn-secondary'}`}
                                                    onClick={() => handleStatusUpdate(p.id, s)} disabled={updating[p.id]}>
                                                    {updating[p.id] ? '…' : `Mark as ${labelMap[s]}`}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
            </div>
        </div>
    );
}
