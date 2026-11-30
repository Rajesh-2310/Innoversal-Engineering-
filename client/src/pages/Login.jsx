import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Mail, Lock, Zap } from 'lucide-react';

export default function Login() {
    const { user, loading, login, loginWithGoogle, resetPassword } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [loadingState, setLoadingState] = useState(false);
    const [showReset, setShowReset] = useState(false);
    const [resetEmail, setResetEmail] = useState('');

    const [errors, setErrors] = useState({ email: '', password: '' });
    const [apiError, setApiError] = useState('');

    useEffect(() => {
        if (!loading && user) {
            toast.success("Welcome to Innoversal!");
            navigate('/dashboard', { replace: true });
        }
    }, [user, loading, navigate]);

    const validate = () => {
        let tempErrors = { email: '', password: '' };
        let isValid = true;

        if (!form.email.trim()) {
            tempErrors.email = 'Username or email is required';
            isValid = false;
        } else if (form.email.includes('@') && !/\S+@\S+\.\S+/.test(form.email)) {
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
            const email = form.email === 'admin' ? 'innoversalengineering@gmail.com' : form.email;
            await login(email, form.password);
            toast.success('Welcome back!');
            navigate('/dashboard');
        } catch (err) {
            let msg;
            switch (err.code) {
                case 'auth/invalid-credential':
                case 'auth/wrong-password':
                case 'auth/user-not-found':
                    msg = 'Incorrect email address or password. Please try again.';
                    break;
                case 'auth/too-many-requests':
                    msg = 'Too many failed login attempts. Account temporarily locked. Try again later or reset password.';
                    break;
                case 'auth/invalid-email':
                    msg = 'Please enter a valid email address.';
                    break;
                default:
                    msg = err.message && err.message.startsWith('Firebase:') 
                        ? err.message.replace('Firebase:', '').trim() 
                        : (err.message || 'Login failed');
            }
            setApiError(msg);
            toast.error(msg);
        } finally {
            setLoadingState(false);
        }
    };

    const handleGoogleLogin = async () => {
        setLoadingState(true);
        setApiError('');
        try {
            await loginWithGoogle();
            toast.success('Logged in with Google successfully!');
            navigate('/dashboard');
        } catch (err) {
            setApiError(err.message || 'Google Login failed');
            toast.error(err.message || 'Google Login failed');
        } finally {
            setLoadingState(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (!resetEmail.trim() || !/\S+@\S+\.\S+/.test(resetEmail)) {
            toast.error('Please enter a valid email address');
            return;
        }
        setLoadingState(true);
        try {
            await resetPassword(resetEmail);
            toast.success('Password reset email sent! Check your inbox.');
            setShowReset(false);
        } catch (err) {
            toast.error(err.message || 'Password reset failed');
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

    if (showReset) {
        return (
            <div className="auth-page">
                <div className="auth-sparks-container">
                    {[...Array(12)].map((_, i) => (
                        <div key={i} className={`auth-spark spark-path-${i + 1}`} />
                    ))}
                </div>
                <div className="card auth-card glass">
                    <div style={{ textAlign: 'center', marginBottom: 32 }}>
                        <h1 style={{ fontSize: 26 }}>Reset Password</h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 8 }}>Enter your email to receive a password reset link</p>
                    </div>
                    <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div className="form-group">
                            <label>Email Address</label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input className="form-input" style={{ paddingLeft: 38 }} type="email" placeholder="you@example.com"
                                    value={resetEmail} onChange={e => setResetEmail(e.target.value)} required />
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary btn-full" disabled={loadingState}>
                            {loadingState ? 'Sending...' : 'Send Reset Link'}
                        </button>
                        <button type="button" className="btn btn-secondary btn-full" onClick={() => setShowReset(false)}>
                            Back to Login
                        </button>
                    </form>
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
                    <h1 style={{ fontSize: 26 }}>Welcome back</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 8 }}>Sign in to your Innoversal Engineering account</p>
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
                        <label style={{ color: errors.email ? '#ef4444' : 'var(--text-secondary)' }}>Username / Email</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: errors.email ? '#ef4444' : 'var(--text-muted)' }} />
                            <input
                                className="form-input"
                                style={{
                                    paddingLeft: 38,
                                    borderColor: errors.email ? '#ef4444' : 'var(--border)',
                                    boxShadow: errors.email ? '0 0 0 1px rgba(239, 68, 68, 0.15)' : 'none'
                                }}
                                type="text"
                                placeholder="admin or you@example.com"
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
                                placeholder="••••••••"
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
                    <div style={{ textAlign: 'right', marginTop: -8 }}>
                        <button type="button" onClick={() => setShowReset(true)} style={{ background: 'none', border: 'none', color: 'var(--purple-light)', fontSize: 13, cursor: 'pointer', padding: 0 }}>
                            Forgot Password?
                        </button>
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: 8 }} disabled={loadingState}>
                        {loadingState ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0', color: 'var(--text-muted)', fontSize: 13 }}>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border)' }}></div>
                    <span style={{ padding: '0 10px' }}>or</span>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border)' }}></div>
                </div>

                <button type="button" className="btn btn-secondary btn-full" onClick={handleGoogleLogin} disabled={loadingState} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg viewBox="0 0 24 24" width="16" height="16" style={{ marginRight: 8 }}>
                        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69c-.29 1.5-.14 2.97-2.31 4.41l3.57 2.77c2.08-1.92 3.79-4.74 3.79-9.03z"/>
                        <path fill="#34A853" d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.57-2.77c-.99.66-2.23 1.06-3.79 1.06-2.91 0-5.38-1.97-6.26-4.62H2.18v2.87C4.16 21.84 7.82 24 12 24z"/>
                        <path fill="#FBBC05" d="M5.74 14.76c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.7H2.18C1.43 9.17 1 10.83 1 12.68c0 1.85.43 3.51 1.18 4.98l3.56-2.9z"/>
                        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.96 1.19 15.24 0 12 0 7.82 0 4.16 2.16 2.18 5.7L5.74 8.57c.88-2.65 3.35-4.62 6.26-4.62z"/>
                    </svg>
                    Sign in with Google
                </button>

                <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--text-secondary)' }}>
                    Don't have an account? <Link to="/register" style={{ color: 'var(--purple-light)', fontWeight: 600 }}>Sign up free</Link>
                </p>
            </div>
        </div>
    );
}
