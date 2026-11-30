import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';

// Lazy-loaded pages for code-splitting & faster initial load
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const HackathonList = lazy(() => import('./pages/HackathonList'));
const HackathonDetail = lazy(() => import('./pages/HackathonDetail'));
const ProjectIntake = lazy(() => import('./pages/ProjectIntake'));
const MyProjects = lazy(() => import('./pages/MyProjects'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const AdminHackathons = lazy(() => import('./pages/AdminHackathons'));
const AdminProjects = lazy(() => import('./pages/AdminProjects'));
const AdminRegistrations = lazy(() => import('./pages/AdminRegistrations'));
const AdminSettings = lazy(() => import('./pages/AdminSettings'));
const RegisteredStudents = lazy(() => import('./pages/RegisteredStudents'));
const CertificateShare = lazy(() => import('./pages/CertificateShare'));
const AdminCertificates = lazy(() => import('./pages/AdminCertificates'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Scroll to top on route change
function ScrollToTop() {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);
    return null;
}

// Page loading fallback
function PageLoader() {
    return (
        <div className="spinner-wrapper">
            <div className="spinner"></div>
        </div>
    );
}

export default function App() {
    return (
        <ErrorBoundary>
            <Toaster
                position="top-right"
                toastOptions={{
                    style: {
                        background: 'var(--bg-card)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border)',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                    },
                }}
            />
            <ScrollToTop />
            <Navbar />
            <Suspense fallback={<PageLoader />}>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/hackathons" element={<HackathonList />} />
                    <Route path="/hackathons/:id" element={<HackathonDetail />} />

                    <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                    <Route path="/projects" element={<ProtectedRoute><MyProjects /></ProtectedRoute>} />
                    <Route path="/projects/submit" element={<ProtectedRoute><ProjectIntake /></ProtectedRoute>} />
                    {/* Admin routes */}
                    <Route path="/admin/hackathons" element={<ProtectedRoute adminOnly><AdminHackathons /></ProtectedRoute>} />
                    <Route path="/admin/projects" element={<ProtectedRoute adminOnly><AdminProjects /></ProtectedRoute>} />
                    <Route path="/admin/hackathons/:id/registrations" element={<ProtectedRoute adminOnly><AdminRegistrations /></ProtectedRoute>} />
                    <Route path="/admin/registered-students" element={<ProtectedRoute adminOnly><RegisteredStudents /></ProtectedRoute>} />
                    <Route path="/admin/settings" element={<ProtectedRoute adminOnly><AdminSettings /></ProtectedRoute>} />
                    <Route path="/admin/certificates" element={<ProtectedRoute adminOnly><AdminCertificates /></ProtectedRoute>} />
                    
                    {/* Shareable certificate */}
                    <Route path="/certificates/share/:id" element={<CertificateShare />} />

                    {/* 404 */}
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </Suspense>
        </ErrorBoundary>
    );
}
