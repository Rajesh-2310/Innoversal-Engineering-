import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { FolderGit2, Github, ExternalLink, Plus } from 'lucide-react';

const statusBadge = (s) => {
    const map = {
        pending: 'badge-amber', under_review: 'badge-cyan',
        approved: 'badge-green', rejected: 'badge-red'
    };
    const labels = { pending: 'Pending', under_review: 'Under Review', approved: 'Approved', rejected: 'Rejected' };
    return <span className={`badge ${map[s]}`}>{labels[s] || s}</span>;
};

export default function MyProjects() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        if (!user) return;
        const loadMyProjects = async () => {
            try {
                const q = query(collection(db, 'projects'), where('submittedBy', '==', user.id));
                const snap = await getDocs(q);
                setProjects(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            } catch (err) {
                console.error("Error loading user projects: ", err);
            } finally {
                setLoading(false);
            }
        };
        loadMyProjects();
    }, [user]);

    return (
        <div className="page">
            <div className="container">
                <div className="section-header">
                    <div>
                        <h2>📁 My Projects</h2>
                        <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>Track your project submissions and review status</p>
                    </div>
                    <Link to="/projects/submit" className="btn btn-primary">
                        <Plus size={16} /> Submit Project
                    </Link>
                </div>

                {loading ? <div className="spinner-wrapper"><div className="spinner"></div></div> :
                    projects.length === 0 ? (
                        <div className="empty-state">
                            <FolderGit2 size={48} />
                            <h3 style={{ marginTop: 16, color: 'var(--text-secondary)' }}>No projects yet</h3>
                            <p style={{ marginTop: 8, marginBottom: 24 }}>Submit your first project idea to get started.</p>
                            <Link to="/projects/submit" className="btn btn-primary">Submit a Project</Link>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {projects.map(p => (
                                <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                                                <h3 style={{ fontSize: 18 }}>{p.title}</h3>
                                                {statusBadge(p.status)}
                                            </div>
                                            <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{p.description}</p>
                                        </div>
                                    </div>
                                    {p.problemStatement && (
                                        <div style={{ padding: 12, background: 'var(--bg-surface)', borderRadius: 8, border: '1px solid var(--border)' }}>
                                            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>PROBLEM STATEMENT</p>
                                            <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{p.problemStatement}</p>
                                        </div>
                                    )}
                                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                                        {p.techStack && <span style={{ fontSize: 13, color: 'var(--purple-light)' }}>🛠 {p.techStack}</span>}
                                        {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm"><Github size={13} /> GitHub</a>}
                                        {p.demoUrl && <a href={p.demoUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm"><ExternalLink size={13} /> Demo</a>}
                                        <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 'auto' }}>
                                            Submitted {new Date(p.submittedAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    {p.adminNotes && (
                                        <div style={{ padding: 12, background: 'rgba(var(--purple-rgb), 0.06)', borderRadius: 8, border: '1px solid rgba(var(--purple-rgb), 0.15)' }}>
                                            <p style={{ fontSize: 12, color: 'var(--purple-light)', marginBottom: 4 }}>ADMIN NOTES</p>
                                            <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{p.adminNotes}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )
                }
            </div>
        </div>
    );
}
