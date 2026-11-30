import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '70vh',
            padding: 32,
            textAlign: 'center'
        }}>
            <div className="card glass" style={{ maxWidth: 500, padding: '56px 32px' }}>
                <div style={{
                    fontSize: 96,
                    fontWeight: 900,
                    fontFamily: 'Plus Jakarta Sans, Inter, sans-serif',
                    background: 'linear-gradient(135deg, var(--purple-light), var(--pink))',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    lineHeight: 1,
                    marginBottom: 16
                }}>
                    404
                </div>
                <h2 style={{ fontSize: 24, marginBottom: 12 }}>Page Not Found</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 32, lineHeight: 1.6 }}>
                    The page you're looking for doesn't exist or has been moved.
                </p>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Link to="/" className="btn btn-primary">
                        <Home size={14} /> Go Home
                    </Link>
                    <button className="btn btn-secondary" onClick={() => window.history.back()}>
                        <ArrowLeft size={14} /> Go Back
                    </button>
                </div>
            </div>
        </div>
    );
}
