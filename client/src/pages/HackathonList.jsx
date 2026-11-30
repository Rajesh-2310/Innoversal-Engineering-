import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { Calendar, MapPin, Users, Trophy, ArrowRight, Search } from 'lucide-react';

const statusBadge = (s) => {
    const map = { upcoming: 'badge-purple', ongoing: 'badge-green', completed: 'badge-gray' };
    return <span className={`badge ${map[s] || 'badge-gray'}`}>{s}</span>;
};

export default function HackathonList() {
    const [hackathons, setHackathons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const loadData = async () => {
            try {
                const hackSnap = await getDocs(collection(db, 'hackathons'));
                const hackList = hackSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                let regList = [];
                try {
                    const regSnap = await getDocs(collection(db, 'registrations'));
                    regList = regSnap.docs.map(doc => doc.data());
                } catch (regErr) {
                    console.warn("Could not load registration counts (guest limits):", regErr);
                }
                
                const result = hackList.map(h => ({
                    ...h,
                    registrantCount: regList.filter(r => r.hackathonId === h.id).length
                }));
                setHackathons(result);
            } catch (err) {
                console.error("Error loading hackathons: ", err);
                toast.error("Database permission denied. Ensure Firestore Rules are configured.");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const filtered = hackathons.filter(h =>
        h.title.toLowerCase().includes(search.toLowerCase()) ||
        h.theme?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="page">
            <div className="container">
                <div className="section-header">
                    <div>
                        <h2>🏆 Hackathons</h2>
                        <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>Discover and register for upcoming events</p>
                    </div>
                    <div style={{ position: 'relative' }}>
                        <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input className="form-input" style={{ paddingLeft: 36, width: 260 }} placeholder="Search hackathons…"
                            value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                </div>

                {loading ? <div className="spinner-wrapper"><div className="spinner"></div></div> :
                    filtered.length === 0 ? (
                        <div className="empty-state">
                            <Trophy size={48} />
                            <h3 style={{ marginTop: 16, color: 'var(--text-secondary)' }}>No hackathons found</h3>
                            <p style={{ marginTop: 8 }}>Check back soon or ask an admin to create one!</p>
                        </div>
                    ) : (
                        <div className="grid-3">
                            {filtered.map(h => (
                                <div key={h.id} className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', padding: 0 }}>
                                    <div style={{ position: 'relative', width: '100%', height: 160, background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
                                        {h.posterUrl ? (
                                            <img src={h.posterUrl} alt={h.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.15 }}>
                                                <Trophy size={48} />
                                            </div>
                                        )}
                                        <div style={{ position: 'absolute', top: 12, left: 12 }}>
                                            {statusBadge(h.status)}
                                        </div>
                                    </div>
                                    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{h.registrantCount || 0} registered</span>
                                        </div>
                                        <h3 style={{ fontSize: 20, marginBottom: 8 }}>{h.title}</h3>
                                        {h.theme && <p style={{ fontSize: 13, color: 'var(--purple-light)', marginBottom: 12 }}>Theme: {h.theme}</p>}
                                        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 20, lineHeight: 1.5, flex: 1 }}>
                                            {h.description ? h.description.slice(0, 100) + (h.description.length > 100 ? '…' : '') : 'No description provided.'}
                                        </p>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 20 }}>
                                            <span style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <Calendar size={13} color="var(--text-muted)" />
                                                {new Date(h.startDate).toLocaleDateString()} – {new Date(h.endDate).toLocaleDateString()}
                                            </span>
                                            <span style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <MapPin size={13} color="var(--text-muted)" /> {h.venue}
                                            </span>
                                            {h.maxTeams && (
                                                <span style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <Users size={13} color="var(--text-muted)" /> Max {h.maxTeams} teams
                                                </span>
                                            )}
                                        </div>
                                        <Link to={`/hackathons/${h.id}`} className="btn btn-secondary btn-full" style={{ marginTop: 'auto' }}>
                                            View Details <ArrowRight size={15} />
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                }
            </div>
        </div>
    );
}
