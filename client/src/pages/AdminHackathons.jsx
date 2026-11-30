import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { collection, getDocs, doc, addDoc, updateDoc, deleteDoc, query, where, writeBatch } from 'firebase/firestore';
import { compressImage } from '../lib/imageUtils';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Users, X, Trophy, Upload, Image as ImageIcon } from 'lucide-react';

const emptyForm = { title: '', description: '', theme: '', startDate: '', endDate: '', venue: 'Online', maxTeams: '', prizePool: '', status: 'upcoming', posterUrl: '' };

export default function AdminHackathons() {
    const { user } = useAuth();
    const [hackathons, setHackathons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);

    const load = async () => {
        try {
            const hackSnap = await getDocs(collection(db, 'hackathons'));
            const regSnap = await getDocs(collection(db, 'registrations'));
            
            const hackList = hackSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            const regList = regSnap.docs.map(doc => doc.data());
            
            const result = hackList.map(h => ({
                ...h,
                registrantCount: regList.filter(r => r.hackathonId === h.id).length
            }));
            setHackathons(result);
        } catch (err) {
            console.error("Error loading hackathons: ", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
    const openEdit = (h) => {
        setEditing(h.id);
        setForm({ 
            title: h.title, 
            description: h.description, 
            theme: h.theme, 
            startDate: h.startDate?.slice(0, 10), 
            endDate: h.endDate?.slice(0, 10), 
            venue: h.venue, 
            maxTeams: h.maxTeams || '', 
            prizePool: h.prizePool, 
            status: h.status,
            posterUrl: h.posterUrl || ''
        });
        setShowModal(true);
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file size (max 5MB raw before compression)
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image too large. Please use an image under 5MB.");
            return;
        }

        setUploading(true);
        try {
            const dataUrl = await compressImage(file);
            setForm(prev => ({ ...prev, posterUrl: dataUrl }));
            toast.success("Poster compressed & ready! 🖼️");
        } catch (err) {
            console.error("Image compression error: ", err);
            toast.error(err.message || "Failed to process image. Try a different file or paste a URL below.");
        } finally {
            setUploading(false);
            // Reset file input so the same file can be re-selected
            e.target.value = '';
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editing) {
                const docRef = doc(db, 'hackathons', editing);
                await updateDoc(docRef, form);
                toast.success('Hackathon updated!');
            } else {
                const newHackathon = {
                    ...form,
                    createdBy: user?.id || 'admin',
                    createdAt: new Date().toISOString()
                };
                await addDoc(collection(db, 'hackathons'), newHackathon);
                toast.success('Hackathon created! 🎉');
            }
            setShowModal(false);
            load();
        } catch (err) {
            toast.error(err.message || 'Save failed');
        } finally { setSaving(false); }
    };

    const handleDelete = async (id, title) => {
        if (!window.confirm(`Delete "${title}"? This will also remove all registrations.`)) return;
        try {
            await deleteDoc(doc(db, 'hackathons', id));
            
            const regQuery = query(collection(db, 'registrations'), where('hackathonId', '==', id));
            const regSnap = await getDocs(regQuery);
            const batch = writeBatch(db);
            regSnap.docs.forEach(doc => {
                batch.delete(doc.ref);
            });
            await batch.commit();

            toast.success('Hackathon deleted');
            setHackathons(prev => prev.filter(h => h.id !== id));
        } catch (err) { toast.error(err.message || 'Delete failed'); }
    };

    const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    return (
        <div className="page">
            <div className="container">
                <div className="section-header">
                    <div><h2>🏆 Manage Hackathons</h2><p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>Create and manage all hackathon events</p></div>
                    <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Create Hackathon</button>
                </div>

                {loading ? <div className="spinner-wrapper"><div className="spinner"></div></div> :
                    hackathons.length === 0 ? (
                        <div className="empty-state"><Trophy size={48} /><h3 style={{ marginTop: 16 }}>No hackathons yet</h3><p>Create your first event!</p></div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {hackathons.map(h => (
                                <div key={h.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1 }}>
                                        {h.posterUrl ? (
                                            <img src={h.posterUrl} alt="Poster" style={{ width: 80, height: 60, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--border)', flexShrink: 0 }} />
                                        ) : (
                                            <div style={{ width: 80, height: 60, borderRadius: 8, background: 'var(--bg-surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                <Trophy size={20} style={{ color: 'var(--text-muted)' }} />
                                            </div>
                                        )}
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                                                <h3 style={{ fontSize: 18 }}>{h.title}</h3>
                                                <span className={`badge badge-${h.status === 'upcoming' ? 'purple' : h.status === 'ongoing' ? 'green' : 'gray'}`}>{h.status}</span>
                                            </div>
                                            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                                                {new Date(h.startDate).toLocaleDateString()} – {new Date(h.endDate).toLocaleDateString()} · {h.venue} · {h.registrantCount || 0} registered
                                            </p>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 8 }}>
                                        <Link to={`/admin/hackathons/${h.id}/registrations`} className="btn btn-secondary btn-sm"><Users size={14} /> Registrants</Link>
                                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(h)}><Pencil size={14} /></button>
                                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(h.id, h.title)}><Trash2 size={14} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                {/* Modal */}
                {showModal && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: 24 }}>
                        <div className="card glass" style={{ width: '100%', maxWidth: 600, maxHeight: '90vh', overflow: 'auto' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                                <h3 style={{ fontSize: 22 }}>{editing ? 'Edit Hackathon' : 'Create Hackathon'}</h3>
                                <button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}><X size={16} /></button>
                            </div>
                            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                <div className="form-group"><label>Title *</label><input className="form-input" value={form.title} onChange={set('title')} required /></div>
                                <div className="form-group"><label>Theme</label><input className="form-input" placeholder="e.g. AI for Good" value={form.theme} onChange={set('theme')} /></div>
                                <div className="form-group"><label>Description</label><textarea className="form-textarea" value={form.description} onChange={set('description')} /></div>
                                
                                {/* Image upload — client-side compression, no Firebase Storage needed */}
                                <div className="form-group">
                                    <label>Poster Image</label>
                                    {form.posterUrl && (
                                        <div style={{ position: 'relative', width: '100%', height: 160, borderRadius: 8, overflow: 'hidden', marginBottom: 12, border: '1px solid var(--border)' }}>
                                            <img src={form.posterUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            <button type="button" className="btn btn-danger btn-sm" style={{ position: 'absolute', top: 8, right: 8, padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 4 }} onClick={() => setForm(prev => ({ ...prev, posterUrl: '' }))}>
                                                <X size={12} /> Remove
                                            </button>
                                        </div>
                                    )}
                                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                                        <input type="file" accept="image/*" id="poster-upload" style={{ display: 'none' }} onChange={handleImageUpload} disabled={uploading} />
                                        <label htmlFor="poster-upload" className="btn btn-secondary" style={{ cursor: uploading ? 'wait' : 'pointer', margin: 0, display: 'flex', alignItems: 'center', gap: 6, opacity: uploading ? 0.6 : 1 }}>
                                            {uploading ? (
                                                <><div className="spinner" style={{ width: 14, height: 14 }}></div> Compressing...</>
                                            ) : (
                                                <><ImageIcon size={14} /> Upload Image</>
                                            )}
                                        </label>
                                        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>or paste URL below</span>
                                    </div>
                                    <input className="form-input" style={{ marginTop: 8 }} placeholder="https://example.com/poster.jpg" value={form.posterUrl?.startsWith('data:') ? '' : form.posterUrl} onChange={set('posterUrl')} />
                                    {form.posterUrl?.startsWith('data:') && (
                                        <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>✅ Image compressed & embedded ({Math.round(form.posterUrl.length / 1024)}KB)</p>
                                    )}
                                </div>

                                <div className="grid-2-col">
                                    <div className="form-group"><label>Start Date *</label><input className="form-input" type="date" value={form.startDate} onChange={set('startDate')} required /></div>
                                    <div className="form-group"><label>End Date *</label><input className="form-input" type="date" value={form.endDate} onChange={set('endDate')} required /></div>
                                </div>
                                <div className="grid-2-col">
                                    <div className="form-group"><label>Venue</label><input className="form-input" value={form.venue} onChange={set('venue')} /></div>
                                    <div className="form-group"><label>Max Teams</label><input className="form-input" type="number" placeholder="Unlimited" value={form.maxTeams} onChange={set('maxTeams')} /></div>
                                </div>
                                <div className="grid-2-col">
                                    <div className="form-group"><label>Prize Pool</label><input className="form-input" placeholder="e.g. $10,000" value={form.prizePool} onChange={set('prizePool')} /></div>
                                    <div className="form-group">
                                        <label>Status</label>
                                        <select className="form-select" value={form.status} onChange={set('status')}>
                                            <option value="upcoming">Upcoming</option>
                                            <option value="ongoing">Ongoing</option>
                                            <option value="completed">Completed</option>
                                        </select>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                                    <button type="submit" className="btn btn-primary" disabled={saving || uploading}>{saving ? 'Saving…' : editing ? 'Update' : 'Create'}</button>
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
