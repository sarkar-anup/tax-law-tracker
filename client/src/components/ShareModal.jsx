// Share Modal - share change with colleagues
import { useState } from 'react';
import api from '../services/api';
import UserSearch from './UserSearch';
import { Share2, X } from 'lucide-react';

export default function ShareModal({ changeId, onClose }) {
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleShare = async () => {
        if (selectedUsers.length === 0) return;
        setLoading(true);
        try {
            await api.shareChange(changeId, selectedUsers.map(u => u.id));
            alert('Shared successfully!');
            onClose();
        } catch (error) {
            console.error('Failed to share:', error);
            alert('Failed to share. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ overflow: 'visible' }}>
                <div className="modal-header">
                    <h3 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Share2 size={20} /> Share Change
                    </h3>
                    <button className="modal-close" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>
                <div className="modal-body" style={{ overflow: 'visible' }}>
                    <p style={{ marginBottom: 'var(--spacing-4)', color: 'var(--gray-600)' }}>
                        Search for colleagues to share this change with. They'll receive an email notification.
                    </p>

                    <div className="form-group">
                        <label className="form-label">Add People</label>
                        <UserSearch
                            multiSelect={true}
                            selectedUsers={selectedUsers}
                            onMultiChange={setSelectedUsers}
                            placeholder="Search by name or email..."
                        />
                    </div>

                    <div style={{ marginTop: 'var(--spacing-4)', fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                        {selectedUsers.length > 0 ? (
                            <div>Ready to share with <strong>{selectedUsers.length}</strong> people</div>
                        ) : (
                            <div>Search and select people above</div>
                        )}
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleShare} disabled={loading || selectedUsers.length === 0}>
                        {loading ? 'Sharing...' : 'Share Now'}
                    </button>
                </div>
            </div>
        </div>
    );
}
