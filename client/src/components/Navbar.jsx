import { useState } from 'react';
import { useNavigate, NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Trophy, FolderGit2, LayoutDashboard, LogOut, User, Settings, Menu, X } from 'lucide-react';

export default function Navbar() {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = () => {
        setIsOpen(false);
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar glass">
            <div className="container">
                <Link to="/" className="nav-brand" onClick={() => setIsOpen(false)}>
                    <div className="logo-glow-wrapper">
                        <img src="/logo_icon.png" alt="Innoversal Logo" className="logo-icon-animated" />
                    </div>
                    <span className="logo-text-animated">
                        <span className="text-glow">INNOVERSAL</span>
                        <span className="text-sub">ENGINEERING</span>
                    </span>
                </Link>
                
                <button className="nav-toggle" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle menu">
                    {isOpen ? <X size={20} /> : <Menu size={20} />}
                </button>

                <div className={`nav-links ${isOpen ? 'active' : ''}`}>
                    {/* Common link visible to all */}
                    <NavLink to="/hackathons" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)}>
                        <Trophy size={16} /><span>Hackathons</span>
                    </NavLink>

                    {user && isAdmin && (
                        <>
                            <NavLink to="/admin/hackathons" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)}>
                                <Trophy size={16} /><span>Manage Hackathons</span>
                            </NavLink>
                            <NavLink to="/admin/projects" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)}>
                                <FolderGit2 size={16} /><span>Review Projects</span>
                            </NavLink>
                            <NavLink to="/admin/registered-students" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)}>
                                <User size={16} /><span>Registered Students</span>
                            </NavLink>
                            <NavLink to="/admin/settings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)}>
                                <Settings size={16} /><span>Site Settings</span>
                            </NavLink>
                            <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)}>
                                <LayoutDashboard size={16} /><span>Dashboard</span>
                            </NavLink>
                        </>
                    )}

                    {user && !isAdmin && (
                        <>
                            <NavLink to="/projects" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)}>
                                <FolderGit2 size={16} /><span>My Projects</span>
                            </NavLink>
                            <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)}>
                                <LayoutDashboard size={16} /><span>Dashboard</span>
                            </NavLink>
                        </>
                    )}

                    {user ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 8 }} className="nav-user-section">
                            <span style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                                <User size={14} />{user.name}
                                {isAdmin && <span className="badge badge-purple" style={{ marginLeft: 4 }}>Admin</span>}
                            </span>
                            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                                <LogOut size={14} />
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: 8, marginLeft: 8 }} className="nav-auth-section" onClick={() => setIsOpen(false)}>
                            <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
                            <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}
