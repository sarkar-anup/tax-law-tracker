// My Tracker page - shows changes where user is mentioned
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { STATUS_COLORS, JURISDICTIONS, DOMAINS } from '../utils/constants';
import ShareModal from '../components/ShareModal';
import { Filter, Eye, Share2, Inbox, Search } from 'lucide-react';

export default function MyTracker() {
    const navigate = useNavigate();
    const [changes, setChanges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        jurisdiction: '',
        domain: '',
        status: ''
    });
    const [showShare, setShowShare] = useState(false);
    const [shareId, setShareId] = useState(null);

    useEffect(() => {
        fetchData();
    }, [filters]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await api.getTracker(filters);
            setChanges(data.changes || []);
        } catch (error) {
            console.error('Failed to fetch tracker:', error);
        } finally {
            setLoading(false);
        }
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

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">My Tracker</h1>
                    <p className="page-subtitle">Track and view all changes you were mentioned on</p>
                </div>
            </div>

            {/* Filters - Forced Single Line */}
            <div className="filters" style={{
                display: 'flex',
                flexWrap: 'nowrap',
                alignItems: 'center',
                gap: '12px',
                marginBottom: 'var(--spacing-6)',
                background: 'white',
                padding: 'var(--spacing-4)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-sm)',
                overflowX: 'auto',
                paddingBottom: '16px'
            }}>
                <div className="filter-search" style={{ flex: '2 1 300px', minWidth: '250px' }}>
                    <Search className="filter-search-icon" size={18} />
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Search by title or ID"
                        value={filters.search || ''}
                        onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                        style={{ paddingLeft: '40px' }}
                    />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--gray-500)' }}>
                    <Filter size={16} />
                </div>

                <select
                    className="form-select filter-select"
                    value={filters.jurisdiction}
                    onChange={(e) => setFilters(prev => ({ ...prev, jurisdiction: e.target.value }))}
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
                    onChange={(e) => setFilters(prev => ({ ...prev, domain: e.target.value }))}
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
                    onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                    style={{ flex: '1 1 180px' }}
                >
                    <option value="">All Statuses</option>
                    {Object.keys(STATUS_COLORS).map(s => (
                        <option key={s} value={s}>{s}</option>
                    ))}
                </select>
            </div>

            {/* Table */}
            <div className="table-container">
                <div style={{ padding: 'var(--spacing-4) var(--spacing-5)', borderBottom: '1px solid var(--gray-100)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Inbox size={18} className="text-primary-600" />
                    <strong>All Changes ({changes.length})</strong>
                </div>

                {loading ? (
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                    </div>
                ) : changes.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <Inbox size={48} color="var(--gray-300)" />
                        </div>
                        <div className="empty-state-title">No tracked changes</div>
                        <p>You haven't been mentioned in any changes yet.</p>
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
                                <th>Created by</th>
                                <th>Actions</th>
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
                                        <div className="flex items-center gap-2">
                                            <div className="avatar avatar-sm">
                                                {getInitials(change.creator?.name)}
                                            </div>
                                            <span>{change.creator?.name || '-'}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="actions">
                                            <button
                                                className="action-btn"
                                                title="View"
                                                onClick={(e) => { e.stopPropagation(); navigate(`/changes/${change.id}`); }}
                                            >
                                                <Eye size={18} />
                                            </button>
                                            <button
                                                className="action-btn"
                                                title="Share"
                                                onClick={(e) => handleShareClick(change.id, e)}
                                            >
                                                <Share2 size={18} />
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
