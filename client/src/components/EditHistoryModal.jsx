// Edit History Modal - shows version history
import { useState, useEffect } from 'react';
import api from '../services/api';

export default function EditHistoryModal({ changeId, onClose }) {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const data = await api.getChangeHistory(changeId);
                setHistory(data.history || []);
            } catch (error) {
                console.error('Failed to fetch history:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, [changeId]);

    const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';

    const renderDiff = (prev, next) => {
        const changes = [];
        const fields = Object.keys(next);
        fields.forEach(field => {
            if (JSON.stringify(prev[field]) !== JSON.stringify(next[field]) && !['updatedAt', 'createdAt'].includes(field)) {
                changes.push({ field, from: prev[field], to: next[field] });
            }
        });
        return changes;
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
                <div className="modal-header">
                    <h3 className="modal-title">Edit History</h3>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>
                <div className="modal-body">
                    {loading ? (
                        <div className="loading-container"><div className="loading-spinner"></div></div>
                    ) : history.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">📜</div>
                            <div className="empty-state-title">No edit history</div>
                            <p>This change hasn't been edited yet.</p>
                        </div>
                    ) : (
                        <div>
                            {history.map((entry, i) => {
                                const changes = renderDiff(entry.previousValues, entry.newValues);
                                return (
                                    <div key={entry.id} style={{ marginBottom: 'var(--spacing-4)', padding: 'var(--spacing-4)', background: 'var(--gray-50)', borderRadius: 'var(--radius-lg)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)', marginBottom: 'var(--spacing-3)' }}>
                                            <div className="avatar avatar-sm">{getInitials(entry.editor?.name)}</div>
                                            <div>
                                                <div style={{ fontWeight: 500 }}>{entry.editor?.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                                                    {new Date(entry.editedAt).toLocaleString()}
                                                </div>
                                            </div>
                                        </div>
                                        {changes.length > 0 && (
                                            <div style={{ fontSize: '0.875rem' }}>
                                                {changes.map((c, j) => (
                                                    <div key={j} style={{ marginBottom: 'var(--spacing-2)' }}>
                                                        <span style={{ fontWeight: 500 }}>{c.field}:</span>
                                                        <span style={{ color: 'var(--error-600)', textDecoration: 'line-through', marginLeft: 'var(--spacing-2)' }}>
                                                            {String(c.from || '(empty)').substring(0, 50)}
                                                        </span>
                                                        <span style={{ margin: '0 var(--spacing-2)' }}>→</span>
                                                        <span style={{ color: 'var(--success-600)' }}>
                                                            {String(c.to || '(empty)').substring(0, 50)}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={onClose}>Close</button>
                </div>
            </div>
        </div>
    );
}
