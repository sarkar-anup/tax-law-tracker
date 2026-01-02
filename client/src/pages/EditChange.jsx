// Edit Change page - updated to match Add New layout
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { JURISDICTIONS, DOMAINS, CHANGE_TYPES, ENTITIES } from '../utils/constants';
import UserSearch from '../components/UserSearch';
import { Paperclip, FileText } from 'lucide-react';

export default function EditChange() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isPrivileged } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState({});
    const [originalStatus, setOriginalStatus] = useState('');

    // Workflow state
    const [selectedReviewer, setSelectedReviewer] = useState(null);
    const [mentionedUsers, setMentionedUsers] = useState([]);
    const [newFiles, setNewFiles] = useState([]);
    const [existingAttachments, setExistingAttachments] = useState([]);

    const [formData, setFormData] = useState({
        title: '', jurisdiction: '', domain: '', area: '', changeType: '',
        lawSection: '', summary: '', actionRequired: '', sourceUrl: '',
        publishedDate: '', effectiveDate: '', comments: '',
        entitiesImpacted: [], selfApprove: false
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await api.getChange(id);
                const change = data.change;

                if (change.createdBy !== user.id) {
                    alert('You can only edit your own changes');
                    navigate('/dashboard');
                    return;
                }

                setOriginalStatus(change.status);
                setFormData({
                    title: change.title || '',
                    jurisdiction: change.jurisdiction || '',
                    domain: change.domain || '',
                    area: change.area || '',
                    lawSection: change.lawSection || '', // Added
                    changeType: change.changeType || '',
                    summary: change.summary || '',
                    actionRequired: change.actionRequired || '',
                    sourceUrl: change.sourceUrl || '',
                    publishedDate: change.publishedDate || '',
                    effectiveDate: change.effectiveDate || '',
                    comments: change.comments || '',
                    entitiesImpacted: change.EntityImpacteds?.map(e => e.entityName) || [],
                    selfApprove: false // Default to false on edit, unless we want to detect it? 
                    // Usually edit resets self-approval logic or we keep existing reviewer logic.
                    // Let's rely on reviewerId presence.
                });

                if (change.reviewer) {
                    setSelectedReviewer(change.reviewer);
                }

                if (change.Mentions) {
                    setMentionedUsers(change.Mentions.map(m => m.User).filter(Boolean));
                }

                if (change.Attachments) {
                    setExistingAttachments(change.Attachments);
                }

            } catch (error) {
                console.error('Failed to fetch change:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id, user, navigate]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }));
    };

    const handleFileChange = (e) => {
        const selected = Array.from(e.target.files);
        setNewFiles(prev => [...prev, ...selected]);
    };

    const removeNewFile = (index) => {
        setNewFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleEntityToggle = (entity) => {
        setFormData(prev => ({
            ...prev,
            entitiesImpacted: prev.entitiesImpacted.includes(entity)
                ? prev.entitiesImpacted.filter(e => e !== entity)
                : [...prev.entitiesImpacted, entity]
        }));
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.title) newErrors.title = 'Required';
        if (!formData.jurisdiction) newErrors.jurisdiction = 'Required';
        if (!formData.domain) newErrors.domain = 'Required';
        if (!formData.changeType) newErrors.changeType = 'Required';
        if (!formData.summary) newErrors.summary = 'Required';
        if (formData.entitiesImpacted.length === 0) newErrors.entitiesImpacted = 'Select at least one';
        if (!formData.sourceUrl) newErrors.sourceUrl = 'Required';
        if (!formData.publishedDate) newErrors.publishedDate = 'Required';
        if (!formData.selfApprove && !selectedReviewer) newErrors.reviewerId = 'Required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setSaving(true);
        try {
            const data = new FormData();

            // Build FormData
            Object.keys(formData).forEach(key => {
                if (key === 'entitiesImpacted') {
                    data.append('entitiesImpacted', JSON.stringify(formData[key]));
                } else if (key === 'selfApprove') {
                    data.append('selfApprove', String(formData[key]));
                } else {
                    data.append(key, formData[key]);
                }
            });

            data.append('mentionedUserIds', JSON.stringify(mentionedUsers.map(u => u.id)));

            if (!formData.selfApprove && selectedReviewer) {
                data.append('reviewerId', selectedReviewer.id);
            }

            // Append NEW files only
            newFiles.forEach(file => {
                data.append('attachments', file);
            });

            const result = await api.updateChange(id, data);

            if (result.statusChanged) {
                alert('Note: Status changed to "Needs Re-verification" (previously approved or review needed).');
            }
            navigate(`/changes/${id}`);
        } catch (error) {
            setErrors({ submit: error.message });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="loading-container"><div className="loading-spinner"></div></div>;
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Edit Tax Law Change</h1>
                    {originalStatus === 'Approved' && (
                        <p style={{ color: 'var(--warning-600)', fontSize: '0.875rem' }}>
                            ⚠️ Editing an approved entry will require re-verification
                        </p>
                    )}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 'var(--spacing-6)' }}>
                {/* Main Form */}
                <div className="card">
                    <div className="card-body">
                        <form onSubmit={handleSubmit}>
                            {/* Basic Information */}
                            <h3 style={{ marginBottom: 'var(--spacing-4)', color: 'var(--primary-700)' }}>Basic Information</h3>

                            <div className="form-group">
                                <label className="form-label required">Title</label>
                                <input type="text" className={`form-input ${errors.title ? 'error' : ''}`} value={formData.title} onChange={(e) => handleChange('title', e.target.value)} />
                                {errors.title && <div className="form-error">{errors.title}</div>}
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--spacing-3)' }}>
                                <div className="form-group">
                                    <label className="form-label required">Jurisdiction</label>
                                    <select className={`form-select ${errors.jurisdiction ? 'error' : ''}`} value={formData.jurisdiction} onChange={(e) => handleChange('jurisdiction', e.target.value)}>
                                        <option value="">Select</option>
                                        {JURISDICTIONS.map(j => <option key={j} value={j}>{j}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label required">Domain</label>
                                    <select className={`form-select ${errors.domain ? 'error' : ''}`} value={formData.domain} onChange={(e) => handleChange('domain', e.target.value)}>
                                        <option value="">Select</option>
                                        {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Area</label>
                                    <input type="text" className="form-input" value={formData.area} onChange={(e) => handleChange('area', e.target.value)} placeholder="e.g. Tax Rates" />
                                </div>
                                <div className="form-group">
                                    <label className="form-label required">Change Type</label>
                                    <select className={`form-select ${errors.changeType ? 'error' : ''}`} value={formData.changeType} onChange={(e) => handleChange('changeType', e.target.value)}>
                                        <option value="">Select</option>
                                        {CHANGE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Law Details */}
                            <h3 style={{ marginTop: 'var(--spacing-6)', marginBottom: 'var(--spacing-4)', color: 'var(--primary-700)' }}>Law Details</h3>

                            <div className="form-group">
                                <label className="form-label">Law/Section</label>
                                <input type="text" className="form-input" value={formData.lawSection} onChange={(e) => handleChange('lawSection', e.target.value)} placeholder="e.g., Section 199A, IRC §951" />
                            </div>

                            <div className="form-group">
                                <label className="form-label required">Summary of Change</label>
                                <textarea className={`form-textarea ${errors.summary ? 'error' : ''}`} value={formData.summary} onChange={(e) => handleChange('summary', e.target.value)} rows={4} />
                                {errors.summary && <div className="form-error">{errors.summary}</div>}
                            </div>

                            <div className="form-group">
                                <label className="form-label required">Entities Impacted</label>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-2)' }}>
                                    {ENTITIES.map(entity => (
                                        <label key={entity} style={{ display: 'inline-flex', padding: 'var(--spacing-2) var(--spacing-3)', background: formData.entitiesImpacted.includes(entity) ? 'var(--primary-100)' : 'var(--gray-100)', borderRadius: 'var(--radius-full)', cursor: 'pointer', fontSize: '0.875rem', border: formData.entitiesImpacted.includes(entity) ? '1px solid var(--primary-300)' : '1px solid transparent' }}>
                                            <input type="checkbox" checked={formData.entitiesImpacted.includes(entity)} onChange={() => handleEntityToggle(entity)} style={{ display: 'none' }} />
                                            {entity}
                                        </label>
                                    ))}
                                </div>
                                {errors.entitiesImpacted && <div className="form-error">{errors.entitiesImpacted}</div>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Action Required</label>
                                <textarea className="form-textarea" value={formData.actionRequired} onChange={(e) => handleChange('actionRequired', e.target.value)} rows={3} />
                            </div>

                            <div className="form-group">
                                <label className="form-label required">Source Link (URL)</label>
                                <input type="url" className={`form-input ${errors.sourceUrl ? 'error' : ''}`} value={formData.sourceUrl} onChange={(e) => handleChange('sourceUrl', e.target.value)} />
                            </div>

                            {/* Important Dates */}
                            <h3 style={{ marginTop: 'var(--spacing-6)', marginBottom: 'var(--spacing-4)', color: 'var(--primary-700)' }}>Important Dates</h3>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-4)' }}>
                                <div className="form-group">
                                    <label className="form-label required">Published/Announcement Date</label>
                                    <input type="date" className={`form-input ${errors.publishedDate ? 'error' : ''}`} value={formData.publishedDate} onChange={(e) => handleChange('publishedDate', e.target.value)} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Effective/Live Date</label>
                                    <input type="date" className="form-input" value={formData.effectiveDate} onChange={(e) => handleChange('effectiveDate', e.target.value)} />
                                </div>
                            </div>

                            {/* Additional Details */}
                            <h3 style={{ marginTop: 'var(--spacing-6)', marginBottom: 'var(--spacing-4)', color: 'var(--primary-700)' }}>Additional Details</h3>

                            <div className="form-group">
                                <label className="form-label">Attachments</label>

                                {/* Existing Attachments */}
                                {existingAttachments.length > 0 && (
                                    <div style={{ marginBottom: 'var(--spacing-3)' }}>
                                        <div style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 'var(--spacing-2)' }}>Existing Files:</div>
                                        {existingAttachments.map(file => (
                                            <div key={file.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)', padding: 'var(--spacing-2)', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-200)', marginBottom: 'var(--spacing-2)' }}>
                                                <FileText size={16} />
                                                <span style={{ fontSize: '0.875rem', flex: 1 }}>{file.fileName}</span>
                                                <span style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>Saved</span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* New Uploads */}
                                <div style={{ border: '2px dashed var(--gray-300)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-6)', textAlign: 'center', background: 'var(--gray-50)' }}>
                                    <div style={{ fontSize: '2rem', marginBottom: 'var(--spacing-2)' }}>📎</div>
                                    <div style={{ color: 'var(--gray-600)', marginBottom: 'var(--spacing-2)' }}>Add more files</div>
                                    <input type="file" multiple onChange={handleFileChange} style={{ display: 'none' }} id="edit-file-upload" />
                                    <label htmlFor="edit-file-upload" className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>Browse Files</label>
                                </div>

                                {newFiles.length > 0 && (
                                    <div style={{ marginTop: 'var(--spacing-3)' }}>
                                        <div style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 'var(--spacing-2)' }}>New Uploads:</div>
                                        {newFiles.map((file, index) => (
                                            <div key={index} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--spacing-2)', background: 'var(--primary-50)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--spacing-2)', border: '1px solid var(--primary-100)' }}>
                                                <span style={{ fontSize: '0.875rem' }}>{file.name}</span>
                                                <button type="button" onClick={() => removeNewFile(index)} style={{ color: 'var(--error-500)', background: 'none', border: 'none', cursor: 'pointer' }}>×</button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Comments</label>
                                <textarea className="form-textarea" value={formData.comments} onChange={(e) => handleChange('comments', e.target.value)} rows={3} />
                            </div>

                            {errors.submit && <div style={{ padding: 'var(--spacing-3)', background: 'var(--error-50)', color: 'var(--error-600)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--spacing-4)' }}>{errors.submit}</div>}
                        </form>
                    </div>
                </div>

                {/* Sidebar */}
                <div>
                    {/* Workflow */}
                    <div className="card" style={{ marginBottom: 'var(--spacing-4)' }}>
                        <div className="card-header"><h4>Workflow</h4></div>
                        <div className="card-body">
                            {isPrivileged && (
                                <div className="form-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)', padding: 'var(--spacing-4)', background: formData.selfApprove ? 'var(--success-50)' : 'var(--gray-50)', borderRadius: 'var(--radius-lg)', cursor: 'pointer', border: formData.selfApprove ? '1px solid var(--success-200)' : '1px solid var(--gray-200)' }}>
                                        <input type="checkbox" checked={formData.selfApprove} onChange={(e) => handleChange('selfApprove', e.target.checked)} />
                                        <div>
                                            <div style={{ fontWeight: 600 }}>Self-approve</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>Skip review process</div>
                                        </div>
                                    </label>
                                </div>
                            )}

                            <div className="form-group" style={{ opacity: formData.selfApprove ? 0.5 : 1 }}>
                                <label className="form-label required">Reviewer</label>
                                <UserSearch
                                    value={selectedReviewer}
                                    onChange={setSelectedReviewer}
                                    placeholder="Search by name or email..."
                                    excludeIds={[user?.id]}
                                />
                                {errors.reviewerId && <div className="form-error">{errors.reviewerId}</div>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Mention Colleagues</label>
                                <UserSearch
                                    multiSelect={true}
                                    selectedUsers={mentionedUsers}
                                    onMultiChange={setMentionedUsers}
                                    placeholder="Search to add..."
                                    excludeIds={[user?.id]}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="card">
                        <div className="card-body">
                            <button className="btn btn-primary w-full" style={{ marginBottom: 'var(--spacing-3)' }} onClick={handleSubmit} disabled={saving}>
                                {saving ? 'Saving...' : '💾 Save Changes'}
                            </button>
                            <button className="btn btn-ghost w-full" onClick={() => navigate(-1)} disabled={saving}>Cancel</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
