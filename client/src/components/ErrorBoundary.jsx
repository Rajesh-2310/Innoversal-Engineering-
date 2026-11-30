import { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary caught:', error, errorInfo);
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null });
    };

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '60vh',
                    padding: 32,
                    textAlign: 'center'
                }}>
                    <div className="card glass" style={{ maxWidth: 480, padding: '48px 32px' }}>
                        <AlertTriangle size={48} color="var(--amber)" style={{ margin: '0 auto 20px' }} />
                        <h2 style={{ fontSize: 24, marginBottom: 12 }}>Something went wrong</h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.6 }}>
                            An unexpected error occurred. Please try refreshing or go back.
                        </p>
                        {this.state.error && (
                            <pre style={{
                                fontSize: 12,
                                color: 'var(--text-muted)',
                                background: 'var(--bg-surface)',
                                padding: 12,
                                borderRadius: 8,
                                marginBottom: 24,
                                overflow: 'auto',
                                maxHeight: 120,
                                textAlign: 'left',
                                border: '1px solid var(--border)'
                            }}>
                                {this.state.error.message}
                            </pre>
                        )}
                        <button className="btn btn-primary" onClick={() => { this.handleReset(); window.location.reload(); }}>
                            <RefreshCw size={14} /> Reload Page
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
