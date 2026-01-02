// App Layout with Sidebar and Header - Amex Design
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import api from '../../services/api';

import {
    LayoutDashboard,
    PlusCircle,
    ClipboardList,
    Eye,
    Bell,
    HelpCircle,
    LogOut,
    User,
    ShieldCheck,
    FileText
} from 'lucide-react';

function Sidebar() {
    const { user } = useAuth();
    const [hasReviewItems, setHasReviewItems] = useState(false);

    useEffect(() => {
        const checkReviewQueue = async () => {
            try {
                const { changes } = await api.getReviewQueue();
                setHasReviewItems(changes && changes.length > 0);
            } catch (error) {
                setHasReviewItems(false);
            }
        };
        if (user) checkReviewQueue();
    }, [user]);

    return (
        <>
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        <div className="sidebar-logo-icon">
                            <FileText size={24} color="white" />
                        </div>
                        <span>Tax Law Tracker</span>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                        <span className="nav-item-icon"><LayoutDashboard size={20} /></span>
                        Dashboard
                    </NavLink>

                    <NavLink to="/add-new-change" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                        <span className="nav-item-icon"><PlusCircle size={20} /></span>
                        Add New Change
                    </NavLink>

                    {hasReviewItems && (
                        <NavLink to="/review-queue" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            <span className="nav-item-icon"><ClipboardList size={20} /></span>
                            Review Queue
                        </NavLink>
                    )}

                    <NavLink to="/my-tracker" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                        <span className="nav-item-icon"><Eye size={20} /></span>
                        My Tracker
                    </NavLink>

                    <NavLink to="/alert-subscription" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                        <span className="nav-item-icon"><Bell size={20} /></span>
                        Alert Subscription
                    </NavLink>
                </nav>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', padding: 'var(--spacing-4) 0' }}>
                    <NavLink to="/help" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                        <span className="nav-item-icon"><HelpCircle size={20} /></span>
                        Help & Support
                    </NavLink>
                </div>
            </aside>
        </>
    );
}

function Header() {
    const { user, logout } = useAuth();

    const getInitials = (name) => {
        return name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';
    };

    return (
        <header className="header">
            <div className="header-actions">
                <div className="flex items-center gap-3">
                    <div className="avatar">{getInitials(user?.name)}</div>
                    <div>
                        <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{user?.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            {user?.designation} {user?.isPrivileged && <ShieldCheck size={12} className="text-warning-500" />}
                        </div>
                    </div>
                </div>

                <button className="btn btn-secondary btn-sm" onClick={logout} title="Logout">
                    <LogOut size={16} />
                </button>
            </div>
        </header>
    );
}

export default function AppLayout({ children }) {
    return (
        <div className="app-layout">
            <Sidebar />
            <main className="main-content">
                <Header />
                <div className="page-content">
                    {children}
                </div>
            </main>
        </div>
    );
}
