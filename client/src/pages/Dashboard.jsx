// Dashboard page with My Changes / All Changes tabs
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { STATUS_COLORS, JURISDICTIONS, DOMAINS, STATUSES } from '../utils/constants';
import ShareModal from '../components/ShareModal';
import {
    Search,
    FileText,
    Clock,
    CheckCircle,
    AlertCircle,
    BarChart2,
    Eye,
    Share2,
    Download,
    LayoutDashboard,
    Filter,
    ShieldCheck
} from 'lucide-react';

export default function Dashboard() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('my');
    const [changes, setChanges] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        search: '',
        jurisdiction: '',
        domain: '',
        status: ''
    });
    const [showShare, setShowShare] = useState(false);
    const [shareId, setShareId] = useState(null);
    const [initialLoad, setInitialLoad] = useState(true);

    // Smart Tab Logic: Default to "All Changes" if "My Changes" is empty on login
    useEffect(() => {
        const checkMyChanges = async () => {
            try {
                const statsData = await api.getStats('my');
                if (statsData.total === 0) {
                    setActiveTab('all');
                }
            } catch (error) {
                console.error('Failed to check initial stats:', error);
            } finally {
                setInitialLoad(false);
            }
        };
        checkMyChanges();
    }, []);

    useEffect(() => {
        if (!initialLoad) {
            fetchData();
        }
    }, [activeTab, filters, initialLoad]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [changesData, statsData] = await Promise.all([
                api.getChanges({
                    view: activeTab,
                    ...filters
                }),
                api.getStats(activeTab)
            ]);

            setChanges(changesData.changes || []);
            setStats(statsData);
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (field, value) => {
        setFilters(prev => ({ ...prev, [field]: value }));
    };

    const handleShareClick = (id, e) => {
        e.stopPropagation();
        setShareId(id);
        setShowShare(true);
    };

    const StatusBadge = ({ status }) => (
        <span className={`badge ${STATUS_COLORS[status] || 'badge-draft'}`}>
            {status}
        </span>
    );

    const getInitials = (name) => {
        return name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';
    };

    const handleExport = () => {
        if (!changes || changes.length === 0) return;

        // Define headers for all available fields
        const headers = [
            'ID',
            'Title',
            'Jurisdiction',
            'Domain',
            'Area',
            'Law Section',
            'Impact',
            'Status',
            'Effective Date',
            'Published Date',
            'Summary',
            'Action Required',
            'Change Type',
            'Source URL',
            activeTab === 'my' ? 'Reviewer' : 'Created By'
        ];

        // Format data
        const csvContent = changes.map(change => {
            const user = activeTab === 'my' ? change.reviewer?.name : change.creator?.name;
            const escape = (text) => `"${(text || '').replace(/"/g, '""')}"`; // Helper to escape text fields

            return [
                change.changeId,
                escape(change.title),
                escape(change.jurisdiction),
                escape(change.domain),
                escape(change.area),
                escape(change.lawSection),
                escape(change.EntityImpacteds?.map(e => e.entityName).join(', ')), // Join array of entities
                change.status,
                change.effectiveDate || '-',
                change.publishedDate || '-',
                escape(change.summary),
                escape(change.actionRequired),
                escape(change.changeType),
                escape(change.sourceUrl),
                escape(user)
            ].join(',');
        });

        // Combine headers and data
        const csvString = [
            headers.join(','),
            ...csvContent
        ].join('\n');

        // Create blob and download (with UTF-8 BOM for Excel compatibility)
        const blob = new Blob(['\ufeff' + csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `tax_changes_${activeTab}_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div>
            {/* Page Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <LayoutDashboard size={28} className="text-primary-600" />
                        Dashboard
                    </h1>
                    <p className="page-subtitle">Track and manage tax law changes</p>
                </div>
                <button className="btn btn-secondary" onClick={handleExport} disabled={loading || changes.length === 0}>
                    <Download size={16} />
                    Export Report
                </button>
            </div>

            {/* Tabs */}
            <div className="tabs" style={{ marginBottom: 'var(--spacing-6)' }}>
                <button
                    className={`tab ${activeTab === 'my' ? 'active' : ''}`}
                    onClick={() => setActiveTab('my')}
                >
                    My Changes
                </button>
                <button
                    className={`tab ${activeTab === 'all' ? 'active' : ''}`}
                    onClick={() => setActiveTab('all')}
                >
                    All Changes
                </button>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon blue">
                        <FileText size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-value">{stats.total || 0}</div>
                        <div className="stat-label">Total Changes</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon orange">
                        <Clock size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-value">{stats.pendingReview || 0}</div>
                        <div className="stat-label">Pending Review</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon green">
                        <CheckCircle size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-value">{activeTab === 'my' ? stats.approved : stats.upcoming || 0}</div>
                        <div className="stat-label">{activeTab === 'my' ? 'Approved' : 'Upcoming'}</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon purple">
                        <AlertCircle size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-value">{stats.live || 0}</div>
                        <div className="stat-label">Live</div>
                    </div>
                </div>
            </div>

            {/* Filters - Forced Single Line */}
            <div className="filters" style={{
                display: 'flex',
                flexWrap: 'nowrap',
                alignItems: 'center',
                gap: '12px',
                overflowX: 'auto',
                paddingBottom: '16px' // Space for scrollbar if needed on very small screens
            }}>
                <div className="filter-search" style={{ flex: '2 1 300px', minWidth: '250px' }}>
                    <Search className="filter-search-icon" size={18} />
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Search by title or ID"
                        value={filters.search}
                        onChange={(e) => handleFilterChange('search', e.target.value)}
                        style={{ paddingLeft: '40px' }}
                    />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--gray-500)' }}>
                    <Filter size={16} />
                </div>

                <select
                    className="form-select filter-select"
                    value={filters.jurisdiction}
                    onChange={(e) => handleFilterChange('jurisdiction', e.target.value)}
                    style={{ flex: '1 1 180px' }}
                >
                    <option value="">All Jurisdictions</option>
                    {JURISDICTIONS.map(j => (
                        <option key={j} value={j}>{j}</option>
                    ))}
                </select>

                <select
                    className="form-select filter-select"
                    value={filters.domain}
                    onChange={(e) => handleFilterChange('domain', e.target.value)}
                    style={{ flex: '1 1 180px' }}
                >
                    <option value="">All Domains</option>
                    {DOMAINS.map(d => (
                        <option key={d} value={d}>{d}</option>
                    ))}
                </select>

                <select
                    className="form-select filter-select"
                    value={filters.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                    style={{ flex: '1 1 180px' }}
                >
                    <option value="">All Statuses</option>
                    {STATUSES.map(s => (
                        <option key={s} value={s}>{s}</option>
                    ))}
                </select>
            </div>

            {/* Table */}
            <div className="table-container">
                <div style={{ padding: 'var(--spacing-4) var(--spacing-5)', borderBottom: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{activeTab === 'my' ? 'My' : 'All'} Changes ({changes.length})</strong>
                </div>

                {loading ? (
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                    </div>
                ) : changes.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <Search size={48} strokeWidth={1} />
                        </div>
                        <div className="empty-state-title">No changes found</div>
                        <p>Try adjusting your filters or add a new change.</p>
                    </div>
                ) : (
                    <table className="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Title</th>
                                <th>Jurisdiction</th>
                                <th>Domain</th>
                                <th>Effect Date</th>
                                <th>Status</th>
                                <th>{activeTab === 'my' ? 'Reviewer' : 'Created by'}</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {changes.map(change => (
                                <tr
                                    key={change.id}
                                    onClick={() => navigate(`/changes/${change.id}`)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <td style={{ fontWeight: 500, color: 'var(--primary-600)' }}>
                                        {change.changeId}
                                    </td>
                                    <td>{change.title}</td>
                                    <td>{change.jurisdiction}</td>
                                    <td>{change.domain}</td>
                                    <td>{change.effectiveDate || '-'}</td>
                                    <td><StatusBadge status={change.status} /></td>
                                    <td>
                                        {activeTab === 'my' && !change.reviewer && ['Approved', 'Live'].includes(change.status) ? (
                                            <div className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                <ShieldCheck size={12} /> Self-Approved
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <div className="avatar avatar-sm">
                                                    {getInitials(activeTab === 'my' ? change.reviewer?.name : change.creator?.name)}
                                                </div>
                                                <span>{activeTab === 'my' ? (change.reviewer?.name || '-') : (change.creator?.name || '-')}</span>
                                            </div>
                                        )}
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div className="actions" style={{ justifyContent: 'flex-end' }}>
                                            <button
                                                className="action-btn"
                                                title="View"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate(`/changes/${change.id}`);
                                                }}
                                            >
                                                <Eye size={16} />
                                            </button>
                                            <button
                                                className="action-btn"
                                                title="Share"
                                                onClick={(e) => handleShareClick(change.id, e)}
                                            >
                                                <Share2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {showShare && (
                <ShareModal
                    changeId={shareId}
                    onClose={() => { setShowShare(false); setShareId(null); }}
                />
            )}
        </div>
    );
}
