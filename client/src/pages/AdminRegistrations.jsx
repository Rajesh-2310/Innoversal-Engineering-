import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { collection, getDocs, doc, getDoc, query, where, updateDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { Users, ArrowLeft, Mail, Phone, CheckCircle, XCircle, Clock, School, GraduationCap } from 'lucide-react';

const STATUS_CONFIG = {
    pending: { label: 'Pending', badge: 'badge-amber', icon: <Clock size={12} /> },
    approved: { label: 'Approved', badge: 'badge-green', icon: <CheckCircle size={12} /> },
    rejected: { label: 'Rejected', badge: 'badge-red', icon: <XCircle size={12} /> },
};

export default function AdminRegistrations() {
    const { id } = useParams();
    const [registrations, setRegistrations] = useState([]);
    const [hackathon, setHackathon] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notes, setNotes] = useState({});
    const [updating, setUpdating] = useState({});

    useEffect(() => {
        const loadData = async () => {
            try {
                const hackSnap = await getDoc(doc(db, 'hackathons', id));
                if (hackSnap.exists()) {
                    setHackathon({ id: hackSnap.id, ...hackSnap.data() });
                }

                const q = query(collection(db, 'registrations'), where('hackathonId', '==', id));
                const regSnap = await getDocs(q);
                setRegistrations(regSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            } catch (err) {
                console.error("Error loading registrations: ", err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [id]);

    const handleStatusUpdate = async (regId, status) => {
        setUpdating(prev => ({ ...prev, [regId]: true }));
        try {
            const docRef = doc(db, 'registrations', regId);
            const updateData = {
                status,
                adminNotes: notes[regId] ?? '',
                updatedAt: new Date().toISOString()
            };
            await updateDoc(docRef, updateData);
            setRegistrations(prev => prev.map(r => r.id === regId ? { ...r, ...updateData } : r));
            toast.success(`Registration ${STATUS_CONFIG[status].label}!`);
        } catch (err) {
            toast.error(err.message || 'Update failed');
        } finally {
            setUpdating(prev => ({ ...prev, [regId]: false }));
        }
    };

    const counts = {
        pending: registrations.filter(r => r.status === 'pending').length,
        approved: registrations.filter(r => r.status === 'approved').length,
        rejected: registrations.filter(r => r.status === 'rejected').length,
    };

    return (
        <div className="page">
            <div className="container">
                <Link to="/admin/hackathons" className="btn btn-secondary btn-sm" style={{ marginBottom: 24 }}>
                    <ArrowLeft size={14} /> Back to Hackathons
                </Link>

                <div className="section-header">
                    <div>
                        <h2>👥 Registrations</h2>
                        {hackathon && <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>{hackathon.title} · {registrations.length} total</p>}
                    </div>
                    {/* Summary badges */}
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <span className="badge badge-amber"><Clock size={11} /> {counts.pending} Pending</span>
                        <span className="badge badge-green"><CheckCircle size={11} /> {counts.approved} Approved</span>
                        <span className="badge badge-red"><XCircle size={11} /> {counts.rejected} Rejected</span>
                    </div>
                </div>

                {loading ? <div className="spinner-wrapper"><div className="spinner"></div></div> :
                    registrations.length === 0 ? (
                        <div className="empty-state"><Users size={48} /><h3 style={{ marginTop: 16 }}>No registrations yet</h3></div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {registrations.map((r, i) => {
                                const cfg = STATUS_CONFIG[r.status] || STATUS_CONFIG.pending;
                                return (
                                    <div key={r.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                        {/* Top row */}
                                        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                                            <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, var(--purple), var(--pink))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontWeight: 700, fontSize: 16 }}>
                                                {i + 1}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                                                    <div>
                                                        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 4 }}>{r.teamName || r.userName}</div>
                                                        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                                                            <span style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 5 }}>
                                                                <Mail size={13} color="var(--purple-light)" /> {r.userEmail}
                                                            </span>
                                                            {r.phone && (
                                                                <span style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 5 }}>
                                                                    <Phone size={13} color="var(--cyan)" /> {r.phone}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {(r.college || r.branch || r.year) && (
                                                            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8, padding: '6px 10px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 6, border: '1px solid var(--border)' }}>
                                                                {r.college && (
                                                                    <span style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                                                                        <School size={12} color="var(--purple-light)" /> {r.college}
                                                                    </span>
                                                                )}
                                                                {r.branch && (
                                                                    <span style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                                                                        <GraduationCap size={12} color="var(--pink)" /> {r.branch}
                                                                    </span>
                                                                )}
                                                                {r.year && (
                                                                    <span className="badge badge-purple" style={{ fontSize: 10, padding: '1px 8px' }}>
                                                                        {r.year}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                                                        <span className={`badge ${cfg.badge}`} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                            {cfg.icon} {cfg.label}
                                                        </span>
                                                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                                            {new Date(r.registeredAt).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                </div>
                                                {/* Team Members List */}
                                                {r.registrationType === 'team' && Array.isArray(r.teamMembers) && r.teamMembers.length > 0 && (
                                                    <div style={{ marginTop: 14, marginBottom: 14, border: '1px solid var(--border)', borderRadius: 8, padding: 12, background: 'rgba(255,255,255,0.01)' }}>
                                                        <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--purple-light)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                            <Users size={14} /> Team Members ({r.teamMembers.length})
                                                        </div>
                                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
                                                            {r.teamMembers.map((m, idx) => (
                                                                <div key={idx} style={{ padding: 10, borderRadius: 6, background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', fontSize: 12 }}>
                                                                    <div style={{ fontWeight: 600, color: '#fff', marginBottom: 4 }}>{idx + 1}. {m.name}</div>
                                                                    <div style={{ color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 2 }}>
                                                                        <span>📧 {m.email}</span>
                                                                        <span>📞 {m.phone}</span>
                                                                        <span>🏫 {m.college}</span>
                                                                        <span>🎓 {m.branch} ({m.year})</span>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {r.adminNotes && (
                                                    <div style={{ padding: '8px 12px', background: 'rgba(var(--purple-rgb), 0.06)', borderRadius: 8, border: '1px solid rgba(var(--purple-rgb), 0.15)', fontSize: 13, color: 'var(--text-secondary)' }}>
                                                        <span style={{ color: 'var(--purple-light)', fontWeight: 600, fontSize: 11, display: 'block', marginBottom: 2 }}>ADMIN NOTES</span>
                                                        {r.adminNotes}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Admin action panel */}
                                        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                                            <div className="form-group" style={{ margin: 0 }}>
                                                <label style={{ fontSize: 12 }}>Admin Notes</label>
                                                <textarea
                                                    className="form-textarea"
                                                    style={{ minHeight: 56, fontSize: 13 }}
                                                    placeholder="Optional feedback or reason…"
                                                    value={notes[r.id] ?? (r.adminNotes || '')}
                                                    onChange={e => setNotes(prev => ({ ...prev, [r.id]: e.target.value }))}
                                                />
                                            </div>
                                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                                {r.status !== 'approved' && (
                                                    <button
                                                        className="btn btn-primary btn-sm"
                                                        onClick={() => handleStatusUpdate(r.id, 'approved')}
                                                        disabled={updating[r.id]}
                                                    >
                                                        <CheckCircle size={14} /> {updating[r.id] ? '…' : 'Approve'}
                                                    </button>
                                                )}
                                                {r.status !== 'rejected' && (
                                                    <button
                                                        className="btn btn-danger btn-sm"
                                                        onClick={() => handleStatusUpdate(r.id, 'rejected')}
                                                        disabled={updating[r.id]}
                                                    >
                                                        <XCircle size={14} /> {updating[r.id] ? '…' : 'Reject'}
                                                    </button>
                                                )}
                                                {r.status !== 'pending' && (
                                                    <button
                                                        className="btn btn-secondary btn-sm"
                                                        onClick={() => handleStatusUpdate(r.id, 'pending')}
                                                        disabled={updating[r.id]}
                                                    >
                                                        <Clock size={14} /> {updating[r.id] ? '…' : 'Reset to Pending'}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
            </div>
        </div>
    );
}
