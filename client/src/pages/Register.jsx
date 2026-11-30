import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Mail, Lock, User } from 'lucide-react';

export default function Register() {
    const { user, loading, register, loginWithGoogle } = useAuth();
    const navigate = useNavigate();
    const [errors, setErrors] = useState({ name: '', email: '', password: '' });
    const [apiError, setApiError] = useState('');

    useEffect(() => {
        if (!loading && user) {
            toast.success("Welcome to Innoversal!");
            navigate('/dashboard', { replace: true });
        }
    }, [user, loading, navigate]);

    const validate = () => {
        let tempErrors = { name: '', email: '', password: '' };
        let isValid = true;

        if (!form.name.trim()) {
            tempErrors.name = 'Full name is required';
            isValid = false;
        } else if (form.name.trim().length < 3) {
            tempErrors.name = 'Name must be at least 3 characters';
            isValid = false;
        }

        if (!form.email.trim()) {
            tempErrors.email = 'Email is required';
            isValid = false;
        } else if (!/\S+@\S+\.\S+/.test(form.email)) {
            tempErrors.email = 'Please enter a valid email address';
            isValid = false;
        }

        if (!form.password) {
            tempErrors.password = 'Password is required';
            isValid = false;
        } else if (form.password.length < 6) {
            tempErrors.password = 'Password must be at least 6 characters';
            isValid = false;
        }

        setErrors(tempErrors);
        return isValid;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError('');
        if (!validate()) return;

        setLoadingState(true);
        try {
            await register(form.name, form.email, form.password);
            toast.success('Account created! Welcome to Innoversal Engineering 🎉');
            navigate('/dashboard');
        } catch (err) {
            let msg;
            switch (err.code) {
                case 'auth/email-already-in-use':
                    msg = 'This email address is already registered. Try logging in instead.';
                    break;
                case 'auth/invalid-email':
                    msg = 'Please enter a valid email address format.';
                    break;
                case 'auth/weak-password':
                    msg = 'Password is too weak. Must be at least 6 characters.';
                    break;
                default:
                    msg = err.message && err.message.startsWith('Firebase:') 
                        ? err.message.replace('Firebase:', '').trim() 
                        : (err.message || 'Registration failed');
            }
            setApiError(msg);
            toast.error(msg);
        } finally {
            setLoadingState(false);
        }
    };

    const handleGoogleSignUp = async () => {
        setLoadingState(true);
        setApiError('');
        try {
            await loginWithGoogle();
            toast.success('Registered with Google successfully!');
            navigate('/dashboard');
        } catch (err) {
            setApiError(err.message || 'Google Registration failed');
            toast.error(err.message || 'Google Registration failed');
        } finally {
            setLoadingState(false);
        }
    };

    if (loading) {
        return <div className="spinner-wrapper"><div className="spinner"></div></div>;
    }

    if (user) {
        return (
            <div className="auth-page">
                <div className="card auth-card glass" style={{ textAlign: 'center', padding: '48px 24px' }}>
                    <div style={{ position: 'relative', width: '90px', height: '90px', margin: '0 auto 16px auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div className="logo-glow-wrapper" style={{ width: '90px', height: '90px' }}>
                            <img src="/logo_icon.png" alt="Innoversal Logo" className="logo-icon-animated" style={{ width: '65px', height: '65px' }} />
                        </div>
                    </div>
                    <h1 className="gradient-text" style={{ fontSize: 28, marginBottom: 12 }}>Welcome to Innoversal</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Redirecting to your dashboard...</p>
                    <div className="spinner" style={{ margin: '24px auto 0 auto' }}></div>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-page">
            <div className="auth-sparks-container">
                {[...Array(12)].map((_, i) => (
                    <div key={i} className={`auth-spark spark-path-${i + 1}`} />
                ))}
            </div>
            <div className="card auth-card glass">
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{ position: 'relative', width: '90px', height: '90px', margin: '0 auto 16px auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div className="logo-glow-wrapper" style={{ width: '90px', height: '90px' }}>
                            <img src="/logo_icon.png" alt="Innoversal Logo" className="logo-icon-animated" style={{ width: '65px', height: '65px' }} />
                        </div>
                    </div>
                    <h1 style={{ fontSize: 26 }}>Join Innoversal Engineering</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 8 }}>Create your free account today</p>
                </div>

                {/* API Error Card */}
                {apiError && (
                    <div style={{
                        padding: '12px 16px', borderRadius: 8, background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.25)', color: '#ef4444', fontSize: 13,
                        marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8
                    }}>
                        <span style={{ fontSize: 16 }}>⚠️</span>
                        <span>{apiError}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }} noValidate>
                    <div className="form-group">
                        <label style={{ color: errors.name ? '#ef4444' : 'var(--text-secondary)' }}>Full Name</label>
                        <div style={{ position: 'relative' }}>
                            <User size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: errors.name ? '#ef4444' : 'var(--text-muted)' }} />
                            <input
                                className="form-input"
                                style={{
                                    paddingLeft: 38,
                                    borderColor: errors.name ? '#ef4444' : 'var(--border)',
                                    boxShadow: errors.name ? '0 0 0 1px rgba(239, 68, 68, 0.15)' : 'none'
                                }}
                                placeholder="Vamshi Kumar"
                                value={form.name}
                                onChange={e => {
                                    setForm({ ...form, name: e.target.value });
                                    if (errors.name) setErrors({ ...errors, name: '' });
                                }}
                                required
                            />
                        </div>
                        {errors.name && (
                            <span style={{ color: '#ef4444', fontSize: 12, marginTop: 4, display: 'block' }}>{errors.name}</span>
                        )}
                    </div>
                    <div className="form-group">
                        <label style={{ color: errors.email ? '#ef4444' : 'var(--text-secondary)' }}>Email</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: errors.email ? '#ef4444' : 'var(--text-muted)' }} />
                            <input
                                className="form-input"
                                style={{
                                    paddingLeft: 38,
                                    borderColor: errors.email ? '#ef4444' : 'var(--border)',
                                    boxShadow: errors.email ? '0 0 0 1px rgba(239, 68, 68, 0.15)' : 'none'
                                }}
                                type="email"
                                placeholder="you@example.com"
                                value={form.email}
                                onChange={e => {
                                    setForm({ ...form, email: e.target.value });
                                    if (errors.email) setErrors({ ...errors, email: '' });
                                }}
                                required
                            />
                        </div>
                        {errors.email && (
                            <span style={{ color: '#ef4444', fontSize: 12, marginTop: 4, display: 'block' }}>{errors.email}</span>
                        )}
                    </div>
                    <div className="form-group">
                        <label style={{ color: errors.password ? '#ef4444' : 'var(--text-secondary)' }}>Password</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: errors.password ? '#ef4444' : 'var(--text-muted)' }} />
                            <input
                                className="form-input"
                                style={{
                                    paddingLeft: 38,
                                    borderColor: errors.password ? '#ef4444' : 'var(--border)',
                                    boxShadow: errors.password ? '0 0 0 1px rgba(239, 68, 68, 0.15)' : 'none'
                                }}
                                type="password"
                                placeholder="Min 6 characters"
                                value={form.password}
                                onChange={e => {
                                    setForm({ ...form, password: e.target.value });
                                    if (errors.password) setErrors({ ...errors, password: '' });
                                }}
                                required
                            />
                        </div>
                        {errors.password && (
                            <span style={{ color: '#ef4444', fontSize: 12, marginTop: 4, display: 'block' }}>{errors.password}</span>
                        )}
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: 8 }} disabled={loadingState}>
                        {loadingState ? 'Creating account...' : 'Create Account'}
                    </button>
                </form>

                <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0', color: 'var(--text-muted)', fontSize: 13 }}>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border)' }}></div>
                    <span style={{ padding: '0 10px' }}>or</span>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border)' }}></div>
                </div>

                <button type="button" className="btn btn-secondary btn-full" onClick={handleGoogleSignUp} disabled={loadingState} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: 8 }}>
                        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69c-.29 1.5-.14 2.97-2.31 4.41l3.57 2.77c2.08-1.92 3.79-4.74 3.79-9.03z"/>
                        <path fill="#34A853" d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.57-2.77c-.99.66-2.23 1.06-3.79 1.06-2.91 0-5.38-1.97-6.26-4.62H2.18v2.87C4.16 21.84 7.82 24 12 24z"/>
                        <path fill="#FBBC05" d="M5.74 14.76c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.7H2.18C1.43 9.17 1 10.83 1 12.68c0 1.85.43 3.51 1.18 4.98l3.56-2.9z"/>
                        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.96 1.19 15.24 0 12 0 7.82 0 4.16 2.16 2.18 5.7L5.74 8.57c.88-2.65 3.35-4.62 6.26-4.62z"/>
                    </svg>
                    Sign up with Google
                </button>

                <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--text-secondary)' }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--purple-light)', fontWeight: 600 }}>Sign in</Link>
                </p>
            </div>
        </div>
    );
}
