import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, getDocs, doc, addDoc, deleteDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, Award, Share2, Trash2, Link as LinkIcon, Loader, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DEFAULT_TEMPLATE_URL = '/certificate_template_2.png';
const DEFAULT_OVERLAY_CONFIG = {
    name: { show: true, x: 60, y: 42, size: 16, color: '#0e2238', bold: true, italic: false, fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif' },
    event: { show: true, x: 60, y: 61, size: 18, maxWidth: 0.34, color: '#0e2238', bold: true, italic: false, fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif' },
    date: { show: true, x: 60, y: 86, size: 14, color: '#0e2238', bold: true, italic: false, fontFamily: '"Courier New", Courier, monospace' },
    title: { show: false, x: 62, y: 20, size: 20, color: '#0e2238', bold: true, italic: false, fontFamily: 'Georgia, serif' },
    auth: { show: false, x: 62, y: 93, size: 12, color: '#4a5568', bold: false, italic: false, fontFamily: 'Georgia, serif' }
};

export default function AdminCertificates() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    // Dynamic database lists
    const [hackathons, setHackathons] = useState([]);
    const [registrations, setRegistrations] = useState([]);
    const [issuedCerts, setIssuedCerts] = useState([]);

    // Form inputs
    const [selectedHackathon, setSelectedHackathon] = useState('');
    const [selectedReg, setSelectedReg] = useState('');
    const [certTitle, setCertTitle] = useState('Certificate of Participation');
    // List filtering
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                // Fetch events
                const hackSnap = await getDocs(collection(db, 'hackathons'));
                const hackList = hackSnap.docs.map(d => ({ id: d.id, ...d.data() }));
                setHackathons(hackList);

                // Fetch registrations
                const regSnap = await getDocs(collection(db, 'registrations'));
                const regList = [];
                regSnap.docs.forEach(docSnap => {
                    const data = docSnap.data();
                    
                    // 1. Add leader / primary participant
                    regList.push({
                        id: docSnap.id,
                        ...data,
                        isLeader: true,
                        roleInTeam: data.registrationType === 'team' ? 'Team Leader' : 'Solo'
                    });

                    // 2. Add team members if registrationType is 'team' and teamMembers exists
                    if (data.registrationType === 'team' && Array.isArray(data.teamMembers)) {
                        data.teamMembers.forEach((member, i) => {
                            regList.push({
                                id: `${docSnap.id}_member_${i}`,
                                parentRegId: docSnap.id,
                                userId: data.userId || '',
                                hackathonId: data.hackathonId,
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
                setRegistrations(regList);

                // Fetch issued certificates
                const certSnap = await getDocs(collection(db, 'certificates'));
                setIssuedCerts(certSnap.docs.map(d => ({ id: d.id, ...d.data() })));
            } catch (err) {
                console.error('Failed to load initial data:', err);
                toast.error('Failed to load data from database: ' + (err.message || 'Unknown error'));
            } finally {
                setLoading(false);
            }
        };
        loadInitialData();
    }, []);

    // Filter registrations when selected hackathon changes
    const filteredRegistrations = registrations.filter(r => r.hackathonId === selectedHackathon);

    /**
     * Generates a certificate by loading a template image and overlaying participant details.
     * Uses the default Innoversal Engineering template or a custom uploaded one.
     */
    const generateTemplateCertificateImage = (templateSrc, participantName, hackathonTitle, certType, issueDate, config) => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onerror = () => reject(new Error('Failed to load certificate template image.'));
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');

                // Draw the template as background
                ctx.drawImage(img, 0, 0, img.width, img.height);


                // Helper to draw each text overlay with per-field font control
                const drawOverlay = (text, cfg) => {
                    if (!cfg.show) return;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillStyle = cfg.color || '#0e2238';

                    const scaleFactor = img.width / 800;
                    const fontSize = Math.round(cfg.size * scaleFactor);
                    const fontStyle = cfg.italic ? 'italic' : 'normal';
                    const fontWeight = cfg.bold ? 'bold' : 'normal';
                    const fontFamily = cfg.fontFamily || 'Georgia, serif';
                    ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;

                    const xPos = (cfg.x / 100) * img.width;
                    const yPos = (cfg.y / 100) * img.height;

                    // Auto-truncate long text
                    let display = text;
                    const maxWidth = img.width * (cfg.maxWidth || 0.55);
                    if (ctx.measureText(display).width > maxWidth) {
                        while (ctx.measureText(display + '…').width > maxWidth && display.length > 0) {
                            display = display.slice(0, -1);
                        }
                        display += '…';
                    }
                    ctx.fillText(display, xPos, yPos);
                };

                const dateStr = new Date(issueDate).toLocaleDateString('en-GB').replaceAll('/', ' / ');

                drawOverlay(participantName, config.name);
                drawOverlay(hackathonTitle, config.event);
                drawOverlay(certType, config.title);
                drawOverlay(dateStr, config.date);
                drawOverlay('Innoversal Engineering', config.auth);

                resolve(canvas.toDataURL('image/jpeg', 0.88));
            };
            img.src = templateSrc;
        });
    };

    // generateOverlayCertificateImage is now unified into generateTemplateCertificateImage above.

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate selections
        if (!selectedHackathon) {
            toast.error('Please select a Hackathon');
            return;
        }
        if (!selectedReg) {
            toast.error('Please select a participant');
            return;
        }

        const regObj = registrations.find(r => r.id === selectedReg);
        const hackObj = hackathons.find(h => h.id === selectedHackathon);

        if (!regObj) {
            toast.error('Selected participant registration not found. Please refresh and try again.');
            console.error('Registration not found for ID:', selectedReg, 'Available registrations:', registrations);
            return;
        }
        if (!hackObj) {
            toast.error('Selected hackathon not found. Please refresh and try again.');
            console.error('Hackathon not found for ID:', selectedHackathon, 'Available hackathons:', hackathons);
            return;
        }

        setSubmitting(true);
        try {
            const participantName = regObj.userName || regObj.teamName || 'Participant';
            const issueDate = new Date().toISOString();
            const printedDate = hackObj.endDate || hackObj.startDate || issueDate;
            const finalImageUrl = await generateTemplateCertificateImage(
                DEFAULT_TEMPLATE_URL,
                participantName,
                hackObj.title,
                certTitle,
                printedDate,
                DEFAULT_OVERLAY_CONFIG
            );
            const newCert = {
                userId: regObj.userId,
                userName: participantName,
                userEmail: regObj.userEmail || '',
                hackathonId: selectedHackathon,
                hackathonTitle: hackObj.title,
                title: certTitle,
                imageUrl: finalImageUrl,
                issueDate: issueDate
            };

            console.log('Attempting to issue certificate:', { participantName, hackathonTitle: hackObj.title, certTitle });

            const docRef = await addDoc(collection(db, 'certificates'), newCert);
            console.log('Certificate issued successfully! Doc ID:', docRef.id);

            setIssuedCerts(prev => [{ id: docRef.id, ...newCert }, ...prev]);
            
            // Reset state
            setSelectedReg('');
            toast.success(`Certificate issued to ${participantName}! 🎉`);
        } catch (err) {
            console.error('Certificate issue failed:', err);
            // Provide descriptive error messages
            const errCode = err.code || '';
            const errMsg = err.message || '';
            if (errCode.includes('permission-denied') || errMsg.includes('permission')) {
                toast.error('Permission denied. Your Firestore security rules may be blocking writes to the "certificates" collection. Please update your Firestore rules to allow authenticated writes.');
            } else if (errCode.includes('unavailable') || errMsg.includes('offline')) {
                toast.error('Network error. Unable to reach the database. Please check your internet connection and try again.');
            } else if (errCode.includes('resource-exhausted') || errMsg.includes('quota')) {
                toast.error('Database quota exceeded. The certificate data may be too large. Try using a smaller image.');
            } else if (errMsg.includes('bytes') || errMsg.includes('size') || errMsg.includes('1048576')) {
                toast.error('Certificate image is too large for Firestore (max 1MB). Please use a smaller image or skip the upload to use the auto-generated template.');
            } else {
                toast.error(`Failed to issue certificate: ${errMsg || errCode || 'Unknown error'}`);
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to revoke/delete this certificate?')) return;
        setDeletingId(id);
        try {
            await deleteDoc(doc(db, 'certificates', id));
            setIssuedCerts(prev => prev.filter(c => c.id !== id));
            toast.success('Certificate revoked.');
        } catch (err) {
            console.error('Failed to delete certificate:', err);
            if (err.code?.includes('permission-denied')) {
                toast.error('Permission denied. Your Firestore rules may prevent deleting certificates.');
            } else {
                toast.error(`Failed to revoke certificate: ${err.message || 'Unknown error'}`);
            }
        } finally {
            setDeletingId(null);
        }
    };

    const copyShareLink = (id) => {
        const shareUrl = `${window.location.origin}/certificates/share/${id}`;
        navigator.clipboard.writeText(shareUrl);
        toast.success('Certificate share link copied! 📋');
    };

    const filteredIssuedCerts = issuedCerts.filter(c =>
        (c.userName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.hackathonTitle || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.title || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

    return (
        <div className="page">
            <div className="container" style={{ maxWidth: 1000 }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32, paddingTop: 24 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => navigate('/dashboard')}>
                        <ArrowLeft size={14} /> Back
                    </button>
                    <div>
                        <h1 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 'clamp(22px,3vw,30px)', fontWeight: 700, margin: 0 }}>
                            🎓 Issue Certificates
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: '4px 0 0' }}>
                            Select an event and participant to generate and issue a certificate automatically.
                        </p>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, marginBottom: 40 }}>
                    {/* Issuing form */}
                    <div className="card glass" style={{ height: 'fit-content' }}>
                        <h3 style={{ fontSize: 18, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--purple-light)' }}>
                            <Award size={20} /> Issue Certificate
                        </h3>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            
                            {/* Hackathon selection */}
                            <div className="form-group">
                                <label>1. Select Hackathon</label>
                                <select className="form-input" style={{ width: '100%' }} value={selectedHackathon} onChange={e => { const hackathonId = e.target.value; const hackathon = hackathons.find(h => h.id === hackathonId); setSelectedHackathon(hackathonId); setSelectedReg(''); }}>
                                    <option value="">-- Choose Hackathon --</option>
                                    {hackathons.map(h => (
                                        <option key={h.id} value={h.id}>{h.title}</option>
                                    ))}
                                </select>
                                {hackathons.length === 0 && (
                                    <span style={{ fontSize: 11, color: 'var(--amber)', marginTop: 4, display: 'block' }}>⚠️ No hackathons found in the database.</span>
                                )}
                            </div>

                            {/* Participant selection */}
                            <div className="form-group">
                                <label>2. Select Participant</label>
                                <select className="form-input" style={{ width: '100%' }} value={selectedReg} onChange={e => setSelectedReg(e.target.value)} disabled={!selectedHackathon}>
                                    <option value="">-- Choose Registered Student --</option>
                                    {filteredRegistrations.map(r => (
                                        <option key={r.id} value={r.id}>
                                            {r.userName} {r.registrationType === 'team' ? `(${r.roleInTeam} - ${r.teamName})` : ''} ({r.userEmail || 'No email'})
                                        </option>
                                    ))}
                                </select>
                                {selectedHackathon && filteredRegistrations.length === 0 && (
                                    <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>No registrations found for this event.</span>
                                )}
                            </div>

                            {/* Certificate Title */}
                            <div className="form-group">
                                <label>3. Certificate Title / Type</label>
                                <select className="form-input" style={{ width: '100%' }} value={certTitle} onChange={e => setCertTitle(e.target.value)}>
                                    <option value="Certificate of Participation">Certificate of Participation</option>
                                    <option value="Certificate of Excellence">Certificate of Excellence (Winner/Runner)</option>
                                    <option value="Special Recognition Certificate">Special Recognition Certificate</option>
                                </select>
                            </div>

                            <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>
                                Certificate details and layout are applied automatically from the selected event and participant.
                            </p>

                            <button type="submit" className="btn btn-primary btn-full" disabled={submitting} style={{ marginTop: 8 }}>
                                {submitting ? <><Loader size={14} style={{ animation: 'spin 1s linear infinite' }} /> Issuing...</> : <><Save size={14} /> Issue Credential</>}
                            </button>
                        </form>
                    </div>
                    {/* Issued certificates list */}
                    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                            <h3 style={{ fontSize: 18, margin: 0 }}>Issued Credentials</h3>
                            
                            {/* Search */}
                            <div style={{ position: 'relative', flex: '1', maxWidth: 220 }}>
                                <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input className="form-input form-input-sm" style={{ paddingLeft: 30, width: '100%' }} placeholder="Search name/event..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                            </div>
                        </div>

                        {filteredIssuedCerts.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-muted)', fontSize: 14 }}>
                                <Award size={36} style={{ marginBottom: 12, opacity: 0.5 }} />
                                <div>No certificates issued yet.</div>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto', maxHeight: 520 }}>
                                {filteredIssuedCerts.map(c => (
                                    <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg-surface)' }}>
                                        <div style={{ flex: 1, minWidth: 0, paddingRight: 12 }}>
                                            <div style={{ fontWeight: 600, fontSize: 14, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.userName}</div>
                                            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.hackathonTitle}</div>
                                            <div style={{ fontSize: 11, color: 'var(--purple-light)', marginTop: 4 }}>{c.title}</div>
                                        </div>
                                        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                                            <button className="btn btn-secondary btn-icon-only btn-sm" onClick={() => copyShareLink(c.id)} title="Copy shareable link">
                                                <Share2 size={13} />
                                            </button>
                                            <button className="btn btn-secondary btn-icon-only btn-sm" onClick={() => window.open(`/certificates/share/${c.id}`, '_blank')} title="View Live">
                                                <LinkIcon size={13} />
                                            </button>
                                            <button className="btn btn-icon-only btn-sm" onClick={() => handleDelete(c.id)} disabled={deletingId === c.id} style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }} title="Revoke Certificate">
                                                {deletingId === c.id ? <Loader size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <Trash2 size={13} />}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
