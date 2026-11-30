import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { Trophy, FolderGit2, Users, Settings, ArrowRight, Award, Share2, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Dashboard() {
    const { user, isAdmin } = useAuth();
    const [stats, setStats] = useState({
        hackathons: 0,
        myRegs: 0,
        myProjects: 0,
        pendingProjects: 0,
        totalProjects: 0,
        myCerts: 0
    });
    const [myRegs, setMyRegs] = useState([]);
    const [myCerts, setMyCerts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        const fetchData = async () => {
            try {
                const hackSnap = await getDocs(collection(db, 'hackathons'));
                const hackathons = hackSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                if (!isAdmin) {
                    const regQuery = query(collection(db, 'registrations'), where('userId', '==', user.id));
                    const regSnap = await getDocs(regQuery);
                    const rawRegs = regSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                    
                    const fullRegs = rawRegs.map(r => ({
                        ...r,
                        hackathon: hackathons.find(h => h.id === r.hackathonId) || null
                    }));

                    const projQuery = query(collection(db, 'projects'), where('submittedBy', '==', user.id));
                    const projSnap = await getDocs(projQuery);
                    const projects = projSnap.docs.map(doc => doc.data());

                    // Fetch user certificates
                    const certQuery = query(collection(db, 'certificates'), where('userId', '==', user.id));
                    const certSnap = await getDocs(certQuery);
                    const certList = certSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                    setMyRegs(fullRegs.slice(0, 3));
                    setMyCerts(certList);

                    setStats({
                        hackathons: hackathons.length,
                        myRegs: fullRegs.length,
                        myProjects: projects.length,
                        pendingProjects: projects.filter(p => p.status === 'pending').length,
                        totalProjects: 0,
                        myCerts: certList.length
                    });
                } else {
                    const projSnap = await getDocs(collection(db, 'projects'));
                    const projects = projSnap.docs.map(doc => doc.data());

                    setStats({
                        hackathons: hackathons.length,
                        pendingProjects: projects.filter(p => p.status === 'pending').length,
                        totalProjects: projects.length,
                        myRegs: 0,
                        myProjects: 0,
                        myCerts: 0
                    });
                }
            } catch (err) {
                console.error(err);
            }
            setLoading(false);
        };

        fetchData();
    }, [isAdmin, user]);

    const copyCertLink = (id) => {
        const url = `${window.location.origin}/certificates/share/${id}`;
        navigator.clipboard.writeText(url);
        toast.success('Shareable certificate link copied! 📋');
    };

    if (loading)
        return (
            <div className="spinner-wrapper">
                <div className="spinner"></div>
            </div>
        );

    return (
        <div className="page">
            <div className="container">

                {/* Header */}
                <div style={{ marginBottom: 40 }}>
                    <h1 style={{ fontSize: 32, marginBottom: 8 }}>
                        Welcome back,{" "}
                        <span className="gradient-text">{user?.name}</span> 👋
                    </h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        {isAdmin
                            ? 'Admin Dashboard — manage hackathons and review projects.'
                            : 'Your personal hub for hackathons and projects.'}
                    </p>
                </div>

                {/* ================= STATS ================= */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: 16,
                        marginBottom: 40
                    }}
                >
                    {(
                        isAdmin
                            ? [
                                {
                                    icon: <Trophy size={22} color="var(--purple-light)" />,
                                    label: 'Total Hackathons',
                                    value: stats.hackathons,
                                    to: '/admin/hackathons'
                                },
                                {
                                    icon: <FolderGit2 size={22} color="var(--pink)" />,
                                    label: 'Total Projects',
                                    value: stats.totalProjects,
                                    to: '/admin/projects'
                                },
                                {
                                    icon: <FolderGit2 size={22} color="var(--amber)" />,
                                    label: 'Pending Review',
                                    value: stats.pendingProjects,
                                    to: '/admin/projects'
                                },
                            ]
                            : [
                                {
                                    icon: <Trophy size={22} color="var(--purple-light)" />,
                                    label: 'Active Hackathons',
                                    value: stats.hackathons,
                                    to: '/hackathons'
                                },
                                {
                                    icon: <Users size={22} color="var(--cyan)" />,
                                    label: 'My Registrations',
                                    value: stats.myRegs,
                                    to: '/hackathons'
                                },
                                {
                                    icon: <FolderGit2 size={22} color="var(--pink)" />,
                                    label: 'My Projects',
                                    value: stats.myProjects,
                                    to: '/projects'
                                },
                                {
                                    icon: <Award size={22} color="var(--amber)" />,
                                    label: 'My Certificates',
                                    value: stats.myCerts,
                                    to: '#certificates'
                                },
                            ]
                    ).map((s) => (
                        s.to.startsWith('#') ? (
                            <a
                                key={s.label}
                                href={s.to}
                                className="card"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 16,
                                    textDecoration: 'none'
                                }}
                            >
                                <div
                                    style={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 12,
                                        background: 'var(--bg-surface)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                    }}
                                >
                                    {s.icon}
                                </div>
                                <div>
                                    <div
                                        style={{
                                            fontSize: 30,
                                            fontWeight: 800,
                                            fontFamily: 'Plus Jakarta Sans'
                                        }}
                                    >
                                        {s.value}
                                    </div>
                                    <div
                                        style={{
                                            fontSize: 13,
                                            color: 'var(--text-secondary)'
                                        }}
                                    >
                                        {s.label}
                                    </div>
                                </div>
                            </a>
                        ) : (
                            <Link
                                key={s.label}
                                to={s.to}
                                className="card"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 16,
                                    textDecoration: 'none'
                                }}
                            >
                                <div
                                    style={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 12,
                                        background: 'var(--bg-surface)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                    }}
                                >
                                    {s.icon}
                                </div>
                                <div>
                                    <div
                                        style={{
                                            fontSize: 30,
                                            fontWeight: 800,
                                            fontFamily: 'Plus Jakarta Sans'
                                        }}
                                    >
                                        {s.value}
                                    </div>
                                    <div
                                        style={{
                                            fontSize: 13,
                                            color: 'var(--text-secondary)'
                                        }}
                                    >
                                        {s.label}
                                    </div>
                                </div>
                            </Link>
                        )
                    ))}
                </div>

                {/* ================= QUICK ACTIONS ================= */}
                <h3 style={{ fontSize: 18, marginBottom: 16 }}>
                    Quick Actions
                </h3>

                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                        gap: 16
                    }}
                >
                    {(
                        isAdmin
                            ? [
                                {
                                    icon: <Trophy size={20} />,
                                    label: 'Manage Hackathons',
                                    desc: 'Create, edit, and delete events',
                                    to: '/admin/hackathons',
                                    color: 'var(--purple-light)'
                                },
                                {
                                    icon: <FolderGit2 size={20} />,
                                    label: 'Review Projects',
                                    desc: 'Approve or reject submissions',
                                    to: '/admin/projects',
                                    color: 'var(--pink)'
                                },
                                {
                                    icon: <Award size={20} />,
                                    label: 'Issue Certificates',
                                    desc: 'Distribute credentials to users',
                                    to: '/admin/certificates',
                                    color: 'var(--purple-light)'
                                },
                                {
                                    icon: <Settings size={20} />,
                                    label: 'Manage Site Settings',
                                    desc: 'Edit homepage text & counters',
                                    to: '/admin/settings',
                                    color: 'var(--amber)'
                                },
                            ]
                            : [
                                {
                                    icon: <Trophy size={20} />,
                                    label: 'Browse Hackathons',
                                    desc: 'Find and join competitions',
                                    to: '/hackathons',
                                    color: 'var(--purple-light)'
                                },
                                {
                                    icon: <FolderGit2 size={20} />,
                                    label: 'Submit a Project',
                                    desc: 'Share your idea with us',
                                    to: '/projects/submit',
                                    color: 'var(--pink)'
                                },
                                {
                                    icon: <FolderGit2 size={20} />,
                                    label: 'My Projects',
                                    desc: 'View your submissions',
                                    to: '/projects',
                                    color: 'var(--cyan)'
                                },
                            ]
                    ).map((a) => (
                        <Link
                            key={a.label}
                            to={a.to}
                            className="card"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 14
                            }}
                        >
                            <div
                                style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 10,
                                    background: 'var(--bg-surface)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: a.color,
                                    flexShrink: 0
                                }}
                            >
                                {a.icon}
                            </div>

                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: 14, fontWeight: 600 }}>
                                    {a.label}
                                </div>
                                <div
                                    style={{
                                        fontSize: 12,
                                        color: 'var(--text-muted)',
                                        marginTop: 2
                                    }}
                                >
                                    {a.desc}
                                </div>
                            </div>

                            <ArrowRight
                                size={14}
                                color="var(--text-muted)"
                            />
                        </Link>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 32, marginTop: 40 }}>
                    {/* ================= RECENT REGISTRATIONS ================= */}
                    {!isAdmin && myRegs.length > 0 && (
                        <div>
                            <h3 style={{ fontSize: 18, marginBottom: 16 }}>
                                Recent Registrations
                            </h3>

                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 12
                                }}
                            >
                                {myRegs.map((r) => (
                                    <div
                                        key={r.id}
                                        className="card"
                                        style={{
                                            padding: '16px 20px',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            flexWrap: 'wrap',
                                            gap: 12
                                        }}
                                    >
                                        <div>
                                            <div style={{ fontWeight: 600 }}>
                                                {r.hackathon?.title || 'Hackathon'}
                                            </div>
                                            <div
                                                style={{
                                                    fontSize: 13,
                                                    color: 'var(--text-secondary)',
                                                    marginTop: 2
                                                }}
                                            >
                                                {r.registrationType === 'team' ? `Team: ${r.teamName}` : 'Solo Registration'}
                                            </div>
                                            {r.registrationType === 'team' && Array.isArray(r.teamMembers) && r.teamMembers.length > 0 && (
                                                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                                                    Members: {r.teamMembers.map(m => m.name).join(', ')}
                                                </div>
                                            )}
                                        </div>

                                        <Link
                                            to={`/hackathons/${r.hackathonId}`}
                                            className="btn btn-secondary btn-sm"
                                        >
                                            View
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ================= MY CERTIFICATES ================= */}
                    {!isAdmin && (
                        <div id="certificates">
                            <h3 style={{ fontSize: 18, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Award size={20} color="var(--amber)" /> My Achieved Certificates
                            </h3>

                            {myCerts.length === 0 ? (
                                <div className="card" style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                    <Award size={36} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                                    <div>No certificates issued yet. Keep participating to earn them!</div>
                                </div>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                                    {myCerts.map((c) => (
                                        <div key={c.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16, border: '1px solid var(--border)', background: 'var(--bg-card)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                <div>
                                                    <div style={{ fontSize: 12, color: 'var(--purple-light)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{c.title}</div>
                                                    <h4 style={{ fontSize: 16, fontWeight: 700, marginTop: 4, marginBottom: 2 }}>{c.hackathonTitle}</h4>
                                                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Issued {new Date(c.issueDate).toLocaleDateString()}</span>
                                                </div>
                                                <Award size={24} color="var(--amber)" />
                                            </div>
                                            <div style={{ display: 'flex', gap: 8, borderTop: '1px solid var(--border)', paddingTop: 14, marginTop: 'auto' }}>
                                                <a href={`/certificates/share/${c.id}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, textDecoration: 'none' }}>
                                                    <ExternalLink size={12} /> View Certificate
                                                </a>
                                                <button className="btn btn-secondary btn-sm" onClick={() => copyCertLink(c.id)} title="Copy shareable link">
                                                    <Share2 size={12} /> Share
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}