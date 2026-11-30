import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, getDocs, query, where, addDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Calendar, MapPin, Users, Trophy, Gift, CheckCircle, Phone, Mail, School, GraduationCap } from 'lucide-react';

export default function HackathonDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [hackathon, setHackathon] = useState(null);
    const [loading, setLoading] = useState(true);
    const [registering, setRegistering] = useState(false);
    const [registered, setRegistered] = useState(false);
    const [regForm, setRegForm] = useState({ teamName: '', email: '', phone: '', college: '', branch: '', year: '' });
    const [regType, setRegType] = useState('solo');
    const [teamMembers, setTeamMembers] = useState([]);
    const [showForm, setShowForm] = useState(false);

    const handleAddMember = () => {
        setTeamMembers(prev => [
            ...prev,
            { name: '', email: '', phone: '', college: '', branch: '', year: '' }
        ]);
    };

    const handleRemoveMember = (index) => {
        setTeamMembers(prev => prev.filter((_, i) => i !== index));
    };

    const handleMemberChange = (index, field, value) => {
        setTeamMembers(prev => prev.map((member, i) => {
            if (i === index) {
                return { ...member, [field]: value };
            }
            return member;
        }));
    };

    useEffect(() => {
        const loadDetail = async () => {
            try {
                const docRef = doc(db, 'hackathons', id);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const hackData = { id: docSnap.id, ...docSnap.data() };
                    
                    let registrantCount = 0;
                    try {
                        const regQuery = query(collection(db, 'registrations'), where('hackathonId', '==', id));
                        const regSnap = await getDocs(regQuery);
                        registrantCount = regSnap.size;
                    } catch (regErr) {
                        console.warn("Could not load registration count (guest limits):", regErr);
                    }
                    
                    setHackathon({
                        ...hackData,
                        registrantCount
                    });

                    if (user) {
                        try {
                            const userRegQuery = query(
                                collection(db, 'registrations'),
                                where('hackathonId', '==', id),
                                where('userId', '==', user.id)
                            );
                            const userRegSnap = await getDocs(userRegQuery);
                            setRegistered(!userRegSnap.empty);
                        } catch (userRegErr) {
                            console.warn("Could not check user registration status:", userRegErr);
                        }
                    }
                } else {
                    toast.error('Hackathon not found');
                }
            } catch (err) {
                console.error("Error fetching hackathon: ", err);
                toast.error('Hackathon not found');
            } finally {
                setLoading(false);
            }
        };
        loadDetail();
    }, [id, user]);

    const handleRegister = async (e) => {
        e.preventDefault();
        if (!user) { navigate('/login'); return; }
        if (!regForm.email || !regForm.phone || !regForm.college || !regForm.branch || !regForm.year) {
            toast.error('All required fields (*) must be filled');
            return;
        }

        // Additional validation for team registration
        if (regType === 'team') {
            if (!regForm.teamName.trim()) {
                toast.error('Team Name is required for Team registration');
                return;
            }
            if (teamMembers.length === 0) {
                toast.error('Please add at least one team member');
                return;
            }
            // Check if any team member details are empty
            for (let i = 0; i < teamMembers.length; i++) {
                const member = teamMembers[i];
                if (!member.name || !member.email || !member.phone || !member.college || !member.branch || !member.year) {
                    toast.error(`Please fill in all details for Member #${i + 1}`);
                    return;
                }
            }
        }

        setRegistering(true);
        try {
            const newReg = {
                hackathonId: id,
                userId: user.id,
                userName: user.name,
                userEmail: regForm.email,
                phone: regForm.phone,
                college: regForm.college,
                branch: regForm.branch,
                year: regForm.year,
                teamName: regForm.teamName || user.name,
                registrationType: regType,
                teamMembers: regType === 'team' ? teamMembers : [],
                status: 'pending', // pending | approved | rejected
                adminNotes: '',
                registeredAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            await addDoc(collection(db, 'registrations'), newReg);
            setRegistered(true);
            setShowForm(false);
            setHackathon(prev => ({ ...prev, registrantCount: (prev.registrantCount || 0) + 1 }));
            toast.success("You're registered! 🎉");
        } catch (err) {
            toast.error(err.message || 'Registration failed');
        } finally {
            setRegistering(false);
        }
    };

    if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;
    if (!hackathon) return <div className="page"><div className="container"><p>Hackathon not found.</p></div></div>;

    const statusColors = { upcoming: 'badge-purple', ongoing: 'badge-green', completed: 'badge-gray' };

    return (
        <div className="page">
            <div className="container">
                <div style={{ maxWidth: 800, margin: '0 auto' }}>
                    {/* Header */}
                    <div className="card" style={{ marginBottom: 24, background: 'linear-gradient(135deg, rgba(var(--purple-rgb), 0.08), rgba(var(--pink-rgb), 0.04))', padding: 0, overflow: 'hidden' }}>
                        {hackathon.posterUrl && (
                            <div style={{ width: '100%', height: 280, borderBottom: '1px solid var(--border)', overflow: 'hidden' }}>
                                <img src={hackathon.posterUrl} alt={hackathon.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                        )}
                        <div style={{ padding: 24 }}>
                            <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
                                <span className={`badge ${statusColors[hackathon.status] || 'badge-gray'}`}>{hackathon.status}</span>
                                {hackathon.prizePool && <span className="badge badge-amber"><Gift size={10} /> {hackathon.prizePool}</span>}
                            </div>
                            <h1 style={{ fontSize: 'clamp(24px, 4vw, 36px)', marginBottom: 12 }}>{hackathon.title}</h1>
                            {hackathon.theme && <p style={{ color: 'var(--purple-light)', marginBottom: 16 }}>Theme: {hackathon.theme}</p>}
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 24 }}>
                                {hackathon.description || 'No description provided.'}
                            </p>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                                {[
                                    { icon: <Calendar size={16} color="var(--purple-light)" />, label: 'Dates', value: `${new Date(hackathon.startDate).toLocaleDateString()} – ${new Date(hackathon.endDate).toLocaleDateString()}` },
                                    { icon: <MapPin size={16} color="var(--cyan)" />, label: 'Venue', value: hackathon.venue },
                                    { icon: <Users size={16} color="var(--green)" />, label: 'Registered', value: `${hackathon.registrantCount || 0}${hackathon.maxTeams ? ` / ${hackathon.maxTeams}` : ''} teams` },
                                ].map(item => (
                                    <div key={item.label} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: 16, background: 'var(--bg-surface)', borderRadius: 10, border: '1px solid var(--border)' }}>
                                        {item.icon}
                                        <div>
                                            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>{item.label}</div>
                                            <div style={{ fontSize: 14, fontWeight: 500 }}>{item.value}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Registration */}
                    <div className="card">
                        {registered ? (
                            <div style={{ textAlign: 'center', padding: '24px 0' }}>
                                <CheckCircle size={48} color="var(--green)" style={{ margin: '0 auto 16px' }} />
                                <h3 style={{ fontSize: 22, marginBottom: 8 }}>You're registered!</h3>
                                <p style={{ color: 'var(--text-secondary)' }}>Good luck! Check your dashboard to manage your registrations.</p>
                            </div>
                        ) : hackathon.status === 'completed' ? (
                            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '16px 0' }}>This hackathon has ended.</p>
                        ) : showForm ? (
                            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                <h3 style={{ fontSize: 20, marginBottom: 4 }}>Register for this hackathon</h3>
                                
                                <div className="form-group" style={{ marginBottom: 8 }}>
                                    <label>Participation Type *</label>
                                    <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                                            <input type="radio" name="regType" value="solo" checked={regType === 'solo'} onChange={() => setRegType('solo')} style={{ accentColor: 'var(--purple-light)' }} />
                                            Solo Participant
                                        </label>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                                            <input type="radio" name="regType" value="team" checked={regType === 'team'} onChange={() => setRegType('team')} style={{ accentColor: 'var(--purple-light)' }} />
                                            Team Registration
                                        </label>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Email Address {regType === 'team' ? '(Team Leader)' : ''} *</label>
                                    <div style={{ position: 'relative' }}>
                                        <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                        <input className="form-input" type="email" placeholder="your@email.com" value={regForm.email} onChange={e => setRegForm({ ...regForm, email: e.target.value })} style={{ paddingLeft: 38 }} required />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Phone Number {regType === 'team' ? '(Team Leader)' : ''} *</label>
                                    <div style={{ position: 'relative' }}>
                                        <Phone size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                        <input className="form-input" type="tel" placeholder="+91 98765 43210" value={regForm.phone} onChange={e => setRegForm({ ...regForm, phone: e.target.value })} style={{ paddingLeft: 38 }} required />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>College / Institution {regType === 'team' ? '(Team Leader)' : ''} *</label>
                                    <div style={{ position: 'relative' }}>
                                        <School size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                        <input className="form-input" placeholder="Your College Name" value={regForm.college} onChange={e => setRegForm({ ...regForm, college: e.target.value })} style={{ paddingLeft: 38 }} required />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Branch / Field of Study {regType === 'team' ? '(Team Leader)' : ''} *</label>
                                    <div style={{ position: 'relative' }}>
                                        <GraduationCap size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                        <input className="form-input" placeholder="Computer Science, ECE, Mechanical, etc." value={regForm.branch} onChange={e => setRegForm({ ...regForm, branch: e.target.value })} style={{ paddingLeft: 38 }} required />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Year of Study {regType === 'team' ? '(Team Leader)' : ''} *</label>
                                    <select className="form-select" value={regForm.year} onChange={e => setRegForm({ ...regForm, year: e.target.value })} required>
                                        <option value="">Select Year</option>
                                        <option value="1st Year">1st Year</option>
                                        <option value="2nd Year">2nd Year</option>
                                        <option value="3rd Year">3rd Year</option>
                                        <option value="4th Year">4th Year</option>
                                        <option value="Post Graduate">Post Graduate</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>{regType === 'team' ? 'Team Name *' : 'Team Name (optional)'}</label>
                                    <input className="form-input" placeholder={regType === 'team' ? 'Team Awesome' : 'Solo Team Name'} value={regForm.teamName} onChange={e => setRegForm({ ...regForm, teamName: e.target.value })} required={regType === 'team'} />
                                </div>

                                {regType === 'team' && (
                                    <div style={{ border: '1px solid var(--border)', borderRadius: 12, padding: 20, background: 'rgba(255, 255, 255, 0.01)', marginTop: 10, marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 20 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
                                            <h4 style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--purple-light)' }}>
                                                <Users size={18} /> Team Members Details ({teamMembers.length})
                                            </h4>
                                            <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddMember} style={{ padding: '6px 12px', fontSize: 12 }}>+ Add Member</button>
                                        </div>
                                        {teamMembers.length === 0 ? (
                                            <div style={{ textAlign: 'center', padding: '12px 0', color: 'var(--text-secondary)', fontSize: 13 }}>No team members added yet. Click "+ Add Member" to enter details of other team members.</div>
                                        ) : (
                                            teamMembers.map((member, index) => (
                                                <div key={index} style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 16, background: 'rgba(255,255,255,0.01)', position: 'relative' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                                        <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-muted)' }}>Member #{index + 1}</span>
                                                        <button type="button" onClick={() => handleRemoveMember(index)} style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 6, padding: '2px 8px', fontSize: 11, cursor: 'pointer' }}>Remove</button>
                                                    </div>
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                                                        <div className="form-group" style={{ marginBottom: 0 }}><label style={{ fontSize: 11, marginBottom: 4 }}>Full Name *</label><input className="form-input form-input-sm" placeholder="Member Name" value={member.name} onChange={e => handleMemberChange(index, 'name', e.target.value)} required /></div>
                                                        <div className="form-group" style={{ marginBottom: 0 }}><label style={{ fontSize: 11, marginBottom: 4 }}>Email Address *</label><input className="form-input form-input-sm" type="email" placeholder="member@email.com" value={member.email} onChange={e => handleMemberChange(index, 'email', e.target.value)} required /></div>
                                                        <div className="form-group" style={{ marginBottom: 0 }}><label style={{ fontSize: 11, marginBottom: 4 }}>Phone Number *</label><input className="form-input form-input-sm" type="tel" placeholder="Phone Number" value={member.phone} onChange={e => handleMemberChange(index, 'phone', e.target.value)} required /></div>
                                                        <div className="form-group" style={{ marginBottom: 0 }}><label style={{ fontSize: 11, marginBottom: 4 }}>College / Institution *</label><input className="form-input form-input-sm" placeholder="College Name" value={member.college} onChange={e => handleMemberChange(index, 'college', e.target.value)} required /></div>
                                                        <div className="form-group" style={{ marginBottom: 0 }}><label style={{ fontSize: 11, marginBottom: 4 }}>Branch / Field of Study *</label><input className="form-input form-input-sm" placeholder="Branch Name" value={member.branch} onChange={e => handleMemberChange(index, 'branch', e.target.value)} required /></div>
                                                        <div className="form-group" style={{ marginBottom: 0 }}><label style={{ fontSize: 11, marginBottom: 4 }}>Year of Study *</label><select className="form-select form-select-sm" value={member.year} onChange={e => handleMemberChange(index, 'year', e.target.value)} required><option value="">Select Year</option><option value="1st Year">1st Year</option><option value="2nd Year">2nd Year</option><option value="3rd Year">3rd Year</option><option value="4th Year">4th Year</option><option value="Post Graduate">Post Graduate</option><option value="Other">Other</option></select></div>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                                    <button type="submit" className="btn btn-primary" disabled={registering}>{registering ? 'Registering…' : 'Confirm Registration'}</button>
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                                </div>
                            </form>
                        ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
                                <div>
                                    <h3 style={{ fontSize: 20 }}>Ready to compete?</h3>
                                    <p style={{ color: 'var(--text-secondary)', marginTop: 4 }}>Register now and secure your spot.</p>
                                </div>
                                <button className="btn btn-primary btn-lg" onClick={() => user ? setShowForm(true) : navigate('/login')}>
                                    <Trophy size={18} /> Register Now
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
