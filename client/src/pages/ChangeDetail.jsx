// Change Detail page - view a specific change
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { STATUS_COLORS } from '../utils/constants';
import ShareModal from '../components/ShareModal';
import EditHistoryModal from '../components/EditHistoryModal';
import {
    ArrowLeft,
    Share2,
    Edit,
    History,
    CheckCircle,
    XCircle,
    FileText,
    Calendar,
    Paperclip,
    ExternalLink,
    MessageSquare,
    User,
    Shield,
    ShieldCheck
} from 'lucide-react';

export default function ChangeDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [change, setChange] = useState(null);
    const [permissions, setPermissions] = useState({});
    const [loading, setLoading] = useState(true);
    const [showShare, setShowShare] = useState(false);
    const [showHistory, setShowHistory] = useState(false);

    useEffect(() => {
        fetchChange();
    }, [id]);

    const fetchChange = async () => {
        try {
            const data = await api.getChange(id);
            setChange(data.change);
            setPermissions(data.permissions);
        } catch (error) {
            console.error('Failed to fetch change:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async () => {
        try {
            await api.approveChange(id);
            fetchChange();
        } catch (error) {
            console.error('Failed to approve:', error);
        }
    };

    const handleReject = async () => {
        const reason = prompt('Reason for rejection:');
        if (reason !== null) {
            try {
                await api.rejectChange(id, reason);
                fetchChange();
            } catch (error) {
                console.error('Failed to reject:', error);
            }
        }
    };

    if (loading) {
        return <div className="loading-container"><div className="loading-spinner"></div></div>;
    }

    if (!change) {
        return <div className="empty-state"><div className="empty-state-title">Change not found</div></div>;
    }

    const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';

    return (
        <div>
            <div className="page-header">
                <div>
                    <button className="btn btn-ghost" onClick={() => navigate(-1)} style={{ marginBottom: 'var(--spacing-2)', paddingLeft: 0 }}>
                        <ArrowLeft size={16} /> Back
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)' }}>
                        <h1 className="page-title">{change.title}</h1>
                        <span className={`badge ${STATUS_COLORS[change.status]}`}>{change.status}</span>
                    </div>
                    <p className="page-subtitle">ID: {change.changeId}</p>
                </div>
                <div style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
                    <button className="btn btn-secondary" onClick={() => setShowShare(true)} title="Share">
                        <Share2 size={16} /> Share
                    </button>
                    <button className="btn btn-secondary" onClick={() => setShowHistory(true)} title="Edit History">
                        <History size={16} /> History
                    </button>
                    {permissions.canEdit && (
                        <button className="btn btn-primary" onClick={() => navigate(`/edit-change/${id}`)}>
                            <Edit size={16} /> Edit
                        </button>
                    )}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 'var(--spacing-6)' }}>
                {/* Main Content - Form View */}
                <div className="card">
                    <div className="card-body">
                        {/* Basic Information */}
                        <h3 style={{ marginBottom: 'var(--spacing-4)', color: 'var(--primary-700)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <FileText size={20} /> Basic Information
                        </h3>

                        <div className="form-group">
                            <label className="form-label">Title</label>
                            <input type="text" className="form-input" value={change.title} readOnly />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--spacing-3)' }}>
                            <div className="form-group">
                                <label className="form-label">Jurisdiction</label>
                                <input type="text" className="form-input" value={change.jurisdiction} readOnly />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Domain</label>
                                <input type="text" className="form-input" value={change.domain} readOnly />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Change Type</label>
                                <input type="text" className="form-input" value={change.changeType} readOnly />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Area / Law Section</label>
                            <div style={{ display: 'flex', gap: 'var(--spacing-3)' }}>
                                <input type="text" className="form-input" value={change.area || 'N/A'} readOnly style={{ flex: 1 }} />
                                <input type="text" className="form-input" value={change.lawSection || 'N/A'} readOnly style={{ flex: 1 }} />
                            </div>
                        </div>

                        {/* Details */}
                        <h3 style={{ marginTop: 'var(--spacing-8)', marginBottom: 'var(--spacing-4)', color: 'var(--primary-700)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <FileText size={20} /> Details
                        </h3>

                        <div className="form-group">
                            <label className="form-label">Summary of Change</label>
                            <textarea className="form-textarea" value={change.summary} readOnly rows={4} style={{ background: 'var(--gray-50)' }} />
                        </div>

                        {change.EntityImpacteds?.length > 0 && (
                            <div className="form-group">
                                <label className="form-label">Entities Impacted</label>
                                <div className="tag-container" style={{ padding: 'var(--spacing-3)', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-300)' }}>
                                    {change.EntityImpacteds.map(e => (
                                        <span key={e.id} className="tag" style={{ background: 'var(--primary-100)', color: 'var(--primary-800)', border: '1px solid var(--primary-200)' }}>
                                            {e.entityName}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="form-group">
                            <label className="form-label">Action Required</label>
                            <textarea className="form-textarea" value={change.actionRequired || 'None specified'} readOnly rows={3} style={{ background: 'var(--gray-50)' }} />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Source Link</label>
                            <div className="form-input" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--gray-50)' }}>
                                <ExternalLink size={16} className="text-muted" />
                                <a href={change.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary-600)' }}>
                                    {change.sourceUrl}
                                </a>
                            </div>
                        </div>

                        {/* Dates */}
                        <h3 style={{ marginTop: 'var(--spacing-8)', marginBottom: 'var(--spacing-4)', color: 'var(--primary-700)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Calendar size={20} /> Important Dates
                        </h3>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-4)' }}>
                            <div className="form-group">
                                <label className="form-label">Published Date</label>
                                <input type="text" className="form-input" value={change.publishedDate} readOnly />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Effective Date</label>
                                <input type="text" className="form-input" value={change.effectiveDate || 'Not specified'} readOnly />
                            </div>
                        </div>

                        {/* Attachments */}
                        <h3 style={{ marginTop: 'var(--spacing-8)', marginBottom: 'var(--spacing-4)', color: 'var(--primary-700)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Paperclip size={20} /> Attachments
                        </h3>

                        <div className="form-group">
                            {change.Attachments && change.Attachments.length > 0 ? (
                                <div style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
                                    {change.Attachments.map(file => (
                                        <div key={file.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--spacing-3)', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-200)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)' }}>
                                                <div style={{ padding: '8px', background: 'var(--primary-100)', borderRadius: 'var(--radius-md)', color: 'var(--primary-600)' }}>
                                                    <FileText size={16} />
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{file.fileName}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{(file.fileSize / 1024).toFixed(1)} KB</div>
                                                </div>
                                            </div>
                                            <a
                                                href={`http://localhost:3001/${file.filePath}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn btn-sm btn-ghost"
                                                download
                                            >
                                                Download
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ border: '2px dashed var(--gray-300)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-6)', textAlign: 'center', background: 'var(--gray-50)' }}>
                                    <div style={{ color: 'var(--gray-500)' }}>No attachments available</div>
                                </div>
                            )}
                        </div>

                        {/* Comments */}
                        <h3 style={{ marginTop: 'var(--spacing-8)', marginBottom: 'var(--spacing-4)', color: 'var(--primary-700)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <MessageSquare size={20} /> Comments
                        </h3>
                        <div className="form-group">
                            <textarea
                                className="form-textarea"
                                value={change.comments || 'No comments provided'}
                                readOnly
                                rows={3}
                                style={{ background: 'var(--gray-50)', color: change.comments ? 'inherit' : 'var(--gray-500)' }}
                            />
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div>
                    {/* Review Workflow Actions */}
                    {permissions.canReview && (
                        <div className="card" style={{ marginBottom: 'var(--spacing-4)', border: '2px solid var(--primary-200)' }}>
                            <div className="card-header" style={{ background: 'var(--primary-50)' }}>
                                <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary-800)' }}>
                                    <Shield size={18} /> Review Actions
                                </h4>
                            </div>
                            <div className="card-body">
                                <button className="btn btn-success w-full" onClick={handleApprove} style={{ marginBottom: 'var(--spacing-3)' }}>
                                    <CheckCircle size={18} /> Approve Change
                                </button>
                                <button className="btn btn-danger w-full" onClick={handleReject}>
                                    <XCircle size={18} /> Reject Change
                                </button>
                                <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: 'var(--spacing-3)', textAlign: 'center' }}>
                                    You are the assigned reviewer
                                </div>
                            </div>
                        </div>
                    )}

                    {/* People */}
                    <div className="card" style={{ marginBottom: 'var(--spacing-4)' }}>
                        <div className="card-header"><h4>People</h4></div>
                        <div className="card-body">
                            <div className="form-group">
                                <label className="form-label">Created By</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)', padding: 'var(--spacing-2)', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)' }}>
                                    <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '0.875rem' }}>{getInitials(change.creator?.name)}</div>
                                    <div>
                                        <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{change.creator?.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{change.creator?.email}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Reviewer</label>
                                {change.reviewer ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)', padding: 'var(--spacing-2)', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)' }}>
                                        <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '0.875rem' }}>{getInitials(change.reviewer?.name)}</div>
                                        <div>
                                            <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{change.reviewer?.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{change.reviewer?.email}</div>
                                        </div>
                                    </div>
                                ) : ['Approved', 'Live'].includes(change.status) && !change.reviewerId ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)', padding: 'var(--spacing-2)', background: 'var(--success-50)', borderRadius: 'var(--radius-md)', color: 'var(--success-700)', border: '1px solid var(--success-200)' }}>
                                        <ShieldCheck size={18} />
                                        <span style={{ fontWeight: 500 }}>Self-Approved</span>
                                    </div>
                                ) : (
                                    <div style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>No reviewer assigned</div>
                                )}
                            </div>

                            {change.Mentions && change.Mentions.length > 0 && (
                                <div className="form-group">
                                    <label className="form-label">Mentioned Colleagues</label>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2)' }}>
                                        {change.Mentions.map(mention => (
                                            <div key={mention.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)', padding: 'var(--spacing-2)', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)' }}>
                                                <div className="avatar" style={{ width: '24px', height: '24px', fontSize: '0.75rem' }}>
                                                    {getInitials(mention.User?.name)}
                                                </div>
                                                <span style={{ fontSize: '0.875rem' }}>{mention.User?.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                        </div>
                    </div>

                    {/* Meta */}
                    <div className="card">
                        <div className="card-body">
                            <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                                <div style={{ marginBottom: 'var(--spacing-2)' }}>Created: {new Date(change.createdAt).toLocaleDateString()}</div>
                                <div>Last Updated: {new Date(change.updatedAt).toLocaleDateString()}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {showShare && <ShareModal changeId={id} onClose={() => setShowShare(false)} />}
            {showHistory && <EditHistoryModal changeId={id} onClose={() => setShowHistory(false)} />}
        </div>
    );
}
