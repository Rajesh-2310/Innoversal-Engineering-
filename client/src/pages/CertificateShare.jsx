import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Trophy, Award, Calendar, Share2, Download, ExternalLink, ArrowLeft, Loader } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CertificateShare() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [cert, setCert] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCert = async () => {
            try {
                const docSnap = await getDoc(doc(db, 'certificates', id));
                if (docSnap.exists()) {
                    setCert({ id: docSnap.id, ...docSnap.data() });
                } else {
                    toast.error('Certificate not found.');
                }
            } catch (err) {
                console.error('Failed to load certificate:', err);
                toast.error('Failed to load certificate.');
            } finally {
                setLoading(false);
            }
        };
        fetchCert();
    }, [id]);

    const handleShare = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(url);
        toast.success('Shareable link copied to clipboard! 📋');
    };

    const handleDownload = () => {
        if (!cert?.imageUrl) return;
        const link = document.createElement('a');
        link.href = cert.imageUrl;
        const ext = cert.imageUrl.startsWith('data:image/png') ? 'png' : 'jpg';
        link.download = `Certificate-${(cert.userName || 'Participant').replace(/\s+/g, '-')}.${ext}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

    if (!cert) {
        return (
            <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
                <div className="card" style={{ maxWidth: 450, textAlign: 'center', padding: '40px 24px' }}>
                    <Award size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
                    <h2 style={{ marginBottom: 12 }}>Certificate Not Found</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>The certificate link you followed is invalid or has been revoked.</p>
                    <button className="btn btn-primary" onClick={() => navigate('/')}>Go to Home</button>
                </div>
            </div>
        );
    }

    return (
        <div className="page" style={{ background: 'radial-gradient(circle at 50% 0%, rgba(var(--purple-rgb), 0.12) 0%, transparent 50%), #050507' }}>
            <div className="container" style={{ maxWidth: 850, paddingTop: 40, paddingBottom: 60 }}>
                {/* Back button */}
                <button className="btn btn-secondary btn-sm" style={{ marginBottom: 24, display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={() => navigate(-1)}>
                    <ArrowLeft size={14} /> Back
                </button>

                {/* Main certificate presentation */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                    
                    {/* Frame container */}
                    <div className="card glass" style={{
                        padding: 'clamp(20px, 4vw, 40px)',
                        background: 'rgba(10, 10, 15, 0.7)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: 24,
                        boxShadow: '0 24px 80px rgba(0, 0, 0, 0.6), 0 0 40px rgba(var(--purple-rgb), 0.05)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        {/* Certificate Image Frame */}
                        <div style={{
                            borderRadius: 16,
                            overflow: 'hidden',
                            border: '1px solid rgba(255, 255, 255, 0.06)',
                            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                            background: '#0a0a12',
                            aspectRatio: '1.414 / 1',
                            position: 'relative'
                        }}>
                            {cert.imageUrl ? (
                                <img src={cert.imageUrl} alt="Certificate view" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                            ) : (
                                /* Beautiful fallback SVG design representing a credential certificate if no image is uploaded */
                                <div style={{
                                    width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
                                    justifyContent: 'center', alignItems: 'center', padding: 40,
                                    background: 'linear-gradient(135deg, #09090b 0%, #18181b 100%)',
                                    border: '12px double rgba(255,255,255,0.03)',
                                    boxShadow: 'inset 0 0 100px rgba(0,0,0,0.8)',
                                    color: '#fff', textAlign: 'center'
                                }}>
                                    <div style={{ textTransform: 'uppercase', letterSpacing: '0.3em', fontSize: 11, color: 'rgba(168, 85, 247, 0.7)', marginBottom: 8 }}>Innoversal Engineering</div>
                                    <Award size={64} color="var(--purple-light)" style={{ marginBottom: 16 }} />
                                    <div style={{ textTransform: 'uppercase', letterSpacing: '0.25em', fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>Certificate of Achievement</div>
                                    <div style={{ fontSize: 'clamp(20px, 4vw, 36px)', fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, marginBottom: 8, color: 'var(--purple-light)' }}>
                                        {cert.userName}
                                    </div>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 'clamp(12px, 1.8vw, 15px)', maxWidth: 460, margin: '0 auto 20px', lineHeight: 1.6 }}>
                                        has successfully participated and demonstrated outstanding skill in
                                    </p>
                                    <div style={{ fontSize: 'clamp(16px, 2.5vw, 24px)', fontWeight: 700, marginBottom: 4, color: '#fff' }}>
                                        {cert.hackathonTitle}
                                    </div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center', marginTop: 24 }}>
                                        <Calendar size={13} /> Issued {new Date(cert.issueDate).toLocaleDateString()}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Metadata and Share Control block */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
                        {/* Info details */}
                        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: 'var(--text-primary)', borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>Credential Details</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Recipient Name</span>
                                    <span style={{ fontWeight: 600, color: '#fff' }}>{cert.userName}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Associated Event</span>
                                    <span style={{ fontWeight: 600, color: 'var(--purple-light)' }}>{cert.hackathonTitle}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Certification Type</span>
                                    <span style={{ fontWeight: 600, color: '#fff' }}>{cert.title}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Issue Date</span>
                                    <span style={{ fontWeight: 600, color: '#fff' }}>{new Date(cert.issueDate).toLocaleDateString()}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Credential ID</span>
                                    <span style={{ fontWeight: 600, color: 'var(--text-muted)', fontSize: 12 }}>{cert.id}</span>
                                </div>
                            </div>
                        </div>

                        {/* Actions block */}
                        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14 }}>
                            <div style={{ textAlign: 'center', marginBottom: 6 }}>
                                <div style={{ display: 'inline-flex', alignContent: 'center', padding: '6px 12px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 100, fontSize: 12, color: 'var(--green)', gap: 6 }}>
                                    <CheckCircleIcon /> Verified Credential
                                </div>
                            </div>
                            <button className="btn btn-primary btn-full" onClick={handleShare} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                <Share2 size={16} /> Copy Verification Link
                            </button>
                            {cert.imageUrl && (
                                <button onClick={handleDownload} className="btn btn-secondary btn-full" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                    <Download size={16} /> Save Certificate Image
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function CheckCircleIcon() {
    return (
        <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" style={{ marginTop: 1 }}>
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l5-5z" clipRule="evenodd" />
        </svg>
    );
}
