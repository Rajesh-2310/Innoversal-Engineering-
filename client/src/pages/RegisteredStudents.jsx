import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { Mail, Phone, School, GraduationCap, Trophy, Search, Filter, Calendar, Users } from 'lucide-react';

const STATUS_CONFIG = {
    pending: { label: 'Pending', badge: 'badge-amber' },
    approved: { label: 'Approved', badge: 'badge-green' },
    rejected: { label: 'Rejected', badge: 'badge-red' },
};

export default function RegisteredStudents() {
    const [registrations, setRegistrations] = useState([]);
    const [hackathons, setHackathons] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Filter states
    const [search, setSearch] = useState('');
    const [selectedHackathon, setSelectedHackathon] = useState('');
    const [selectedYear, setSelectedYear] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch hackathons
                const hackSnap = await getDocs(collection(db, 'hackathons'));
                const hackList = hackSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setHackathons(hackList);

                // Fetch registrations
                const regSnap = await getDocs(collection(db, 'registrations'));
                const regList = [];
                
                regSnap.docs.forEach(docSnap => {
                    const data = docSnap.data();
                    const hackathon = hackList.find(h => h.id === data.hackathonId);
                    const hackTitle = hackathon ? hackathon.title : 'Unknown Hackathon';

                    // 1. Add team leader / primary registrant
                    regList.push({
                        id: docSnap.id,
                        ...data,
                        hackathonTitle: hackTitle,
                        isLeader: true,
                        roleInTeam: data.registrationType === 'team' ? 'Team Leader' : 'Solo'
                    });

                    // 2. Add team members if registrationType is 'team' and teamMembers exists
                    if (data.registrationType === 'team' && Array.isArray(data.teamMembers)) {
                        data.teamMembers.forEach((member, i) => {
                            regList.push({
                                id: `${docSnap.id}_member_${i}`,
                                parentRegId: docSnap.id,
                                userId: data.userId, // same user account reference
                                hackathonId: data.hackathonId,
                                hackathonTitle: hackTitle,
                                status: data.status,
                                registrationType: 'team',
                                teamName: data.teamName,
                                userName: member.name,
                                userEmail: member.email,
                                phone: member.phone,
                                college: member.college,
                                branch: member.branch,
                                year: member.year,
                                isLeader: false,
                                roleInTeam: 'Team Member',
                                registeredAt: data.registeredAt
                            });
                        });
                    }
                });

                // Sort by registeredAt latest first
                regList.sort((a, b) => {
                    const dateA = a.registeredAt ? new Date(a.registeredAt) : new Date(0);
                    const dateB = b.registeredAt ? new Date(b.registeredAt) : new Date(0);
                    return dateB - dateA;
                });
                setRegistrations(regList);
            } catch (err) {
                console.error("Error fetching students directory: ", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Filter registrations
    const filteredRegs = registrations.filter(r => {
        const matchesSearch = 
            (r.userName || '').toLowerCase().includes(search.toLowerCase()) ||
            (r.userEmail || '').toLowerCase().includes(search.toLowerCase()) ||
            (r.phone || '').toLowerCase().includes(search.toLowerCase()) ||
            (r.college || '').toLowerCase().includes(search.toLowerCase()) ||
            (r.branch || '').toLowerCase().includes(search.toLowerCase()) ||
            (r.teamName || '').toLowerCase().includes(search.toLowerCase());
        
        const matchesHackathon = selectedHackathon === '' || r.hackathonId === selectedHackathon;
        const matchesYear = selectedYear === '' || r.year === selectedYear;
        const matchesStatus = selectedStatus === '' || r.status === selectedStatus;

        return matchesSearch && matchesHackathon && matchesYear && matchesStatus;
    });

    const resetFilters = () => {
        setSearch('');
        setSelectedHackathon('');
        setSelectedYear('');
        setSelectedStatus('');
    };

    return (
        <div className="page">
            <div className="container">
                {/* Header Banner */}
                <div style={{ marginBottom: 32 }}>
                    <h1 style={{ fontSize: 'clamp(24px, 4vw, 36px)', marginBottom: 8 }}>
                        🎓 Registered <span className="gradient-text">Students Directory</span>
                    </h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        Overview of all students logged in and registered for the hackathons.
                    </p>
                </div>

                {/* Filters card */}
                <div className="card" style={{ marginBottom: 24, padding: 20 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
                            <Filter size={16} color="var(--purple-light)" />
                            <span style={{ fontWeight: 600, fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Search & Filter</span>
                        </div>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                            {/* Search bar */}
                            <div className="form-group">
                                <label style={{ fontSize: 12 }}>Search details</label>
                                <div style={{ position: 'relative' }}>
                                    <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                    <input
                                        className="form-input"
                                        style={{ paddingLeft: 36 }}
                                        placeholder="Name, Gmail, College, Branch..."
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* Hackathon select */}
                            <div className="form-group">
                                <label style={{ fontSize: 12 }}>Hackathon</label>
                                <select 
                                    className="form-select"
                                    value={selectedHackathon}
                                    onChange={e => setSelectedHackathon(e.target.value)}
                                >
                                    <option value="">All Hackathons</option>
                                    {hackathons.map(h => (
                                        <option key={h.id} value={h.id}>{h.title}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Year of study select */}
                            <div className="form-group">
                                <label style={{ fontSize: 12 }}>Year of Study</label>
                                <select
                                    className="form-select"
                                    value={selectedYear}
                                    onChange={e => setSelectedYear(e.target.value)}
                                >
                                    <option value="">All Years</option>
                                    <option value="1st Year">1st Year</option>
                                    <option value="2nd Year">2nd Year</option>
                                    <option value="3rd Year">3rd Year</option>
                                    <option value="4th Year">4th Year</option>
                                    <option value="Post Graduate">Post Graduate</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            {/* Status select */}
                            <div className="form-group">
                                <label style={{ fontSize: 12 }}>Status</label>
                                <select
                                    className="form-select"
                                    value={selectedStatus}
                                    onChange={e => setSelectedStatus(e.target.value)}
                                >
                                    <option value="">All Statuses</option>
                                    <option value="pending">Pending</option>
                                    <option value="approved">Approved</option>
                                    <option value="rejected">Rejected</option>
                                </select>
                            </div>
                        </div>

                        {/* Reset button */}
                        {(search || selectedHackathon || selectedYear || selectedStatus) && (
                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <button className="btn btn-secondary btn-sm" onClick={resetFilters}>
                                    Reset Filters
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Directory Content */}
                {loading ? (
                    <div className="spinner-wrapper"><div className="spinner"></div></div>
                ) : filteredRegs.length === 0 ? (
                    <div className="empty-state" style={{ padding: '60px 0' }}>
                        <Users size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
                        <h3>No students found</h3>
                        <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
                            Try adjusting your filters or search terms.
                        </p>
                    </div>
                ) : (
                    <div>
                        <div style={{ marginBottom: 16, fontSize: 13, color: 'var(--text-secondary)' }}>
                            Showing {filteredRegs.length} of {registrations.length} registered students
                        </div>

                        {/* Desktop / Tablet Table View */}
                        <div className="card" style={{ padding: 0, overflowX: 'auto', border: '1px solid var(--border)' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: 800 }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid var(--border)', background: 'rgba(255, 255, 255, 0.02)' }}>
                                        <th style={{ padding: '16px 20px', fontWeight: 600, fontSize: 13, color: 'var(--text-secondary)' }}>Student Name / Team</th>
                                        <th style={{ padding: '16px 20px', fontWeight: 600, fontSize: 13, color: 'var(--text-secondary)' }}>Contact Info</th>
                                        <th style={{ padding: '16px 20px', fontWeight: 600, fontSize: 13, color: 'var(--text-secondary)' }}>Education Details</th>
                                        <th style={{ padding: '16px 20px', fontWeight: 600, fontSize: 13, color: 'var(--text-secondary)' }}>Hackathon</th>
                                        <th style={{ padding: '16px 20px', fontWeight: 600, fontSize: 13, color: 'var(--text-secondary)' }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRegs.map((r, index) => {
                                        const cfg = STATUS_CONFIG[r.status] || STATUS_CONFIG.pending;
                                        return (
                                            <tr key={r.id} style={{ borderBottom: index === filteredRegs.length - 1 ? 'none' : '1px solid var(--border)', transition: 'background 0.2s' }} className="table-row-hover">
                                                {/* Name / Team */}
                                                <td style={{ padding: '16px 20px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{r.userName}</span>
                                                        {r.registrationType === 'team' && (
                                                            <span className={`badge ${r.isLeader ? 'badge-purple' : 'badge-gray'}`} style={{ fontSize: 9, padding: '2px 8px', borderRadius: 4 }}>
                                                                {r.roleInTeam}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {r.teamName && r.teamName !== r.userName && (
                                                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                                                            <Users size={11} color="var(--purple-light)" /> Team: {r.teamName}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Contact */}
                                                <td style={{ padding: '16px 20px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
                                                        <Mail size={12} color="var(--purple-light)" /> {r.userEmail}
                                                    </div>
                                                    {r.phone && (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                                                            <Phone size={12} color="var(--cyan)" /> {r.phone}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Education */}
                                                <td style={{ padding: '16px 20px' }}>
                                                    {r.college ? (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
                                                            <School size={12} color="var(--purple-light)" /> {r.college}
                                                        </div>
                                                    ) : <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>College N/A</div>}
                                                    
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                                                        {r.branch && (
                                                            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)' }}>
                                                                <GraduationCap size={12} color="var(--pink)" /> {r.branch}
                                                            </span>
                                                        )}
                                                        {r.year && (
                                                            <span className="badge badge-purple" style={{ fontSize: 9, padding: '1px 6px' }}>
                                                                {r.year}
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Hackathon */}
                                                <td style={{ padding: '16px 20px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
                                                        <Trophy size={13} color="var(--amber)" /> {r.hackathonTitle}
                                                    </div>
                                                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <Calendar size={11} /> {r.registeredAt ? new Date(r.registeredAt).toLocaleDateString() : 'N/A'}
                                                    </div>
                                                </td>

                                                {/* Status */}
                                                <td style={{ padding: '16px 20px' }}>
                                                    <span className={`badge ${cfg.badge}`}>
                                                        {cfg.label}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
