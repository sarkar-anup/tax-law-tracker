// Help Popup - Shows support contacts and user guide link
import { useState, useEffect } from 'react';
import api from '../services/api';

export default function HelpPopup({ onClose }) {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchContacts = async () => {
            try {
                const data = await api.getSupportContacts();
                setContacts(data.contacts || []);
            } catch (error) {
                console.error('Failed to fetch support contacts:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchContacts();
    }, []);

    const getInitials = (name) => {
        return name
            ?.split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase() || '?';
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
                <div className="modal-header">
                    <h3 className="modal-title">Help & Support</h3>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <div className="modal-body">
                    <div style={{ marginBottom: 'var(--spacing-6)' }}>
                        <h4 style={{ marginBottom: 'var(--spacing-3)' }}>📚 User Guide</h4>
                        <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginBottom: 'var(--spacing-3)' }}>
                            Access comprehensive documentation on how to use the Tax Law Tracker.
                        </p>
                        <a
                            href="/user-guide.pdf"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary"
                        >
                            📖 Open User Guide
                        </a>
                    </div>

                    <hr style={{ border: 'none', borderTop: '1px solid var(--gray-200)', margin: 'var(--spacing-6) 0' }} />

                    <div>
                        <h4 style={{ marginBottom: 'var(--spacing-4)' }}>👥 Support Contacts</h4>

                        {loading ? (
                            <div className="loading-container">
                                <div className="loading-spinner"></div>
                            </div>
                        ) : contacts.length === 0 ? (
                            <p style={{ color: 'var(--gray-500)' }}>No support contacts available.</p>
                        ) : (
                            <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
                                {contacts.map(contact => (
                                    <div
                                        key={contact.id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 'var(--spacing-4)',
                                            padding: 'var(--spacing-4)',
                                            background: 'var(--gray-50)',
                                            borderRadius: 'var(--radius-lg)',
                                            border: '1px solid var(--gray-100)'
                                        }}
                                    >
                                        <div className="avatar avatar-lg">
                                            {getInitials(contact.name)}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 600, marginBottom: 'var(--spacing-1)' }}>
                                                {contact.name}
                                            </div>
                                            <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: 'var(--spacing-1)' }}>
                                                {contact.designation}
                                            </div>
                                            <div style={{ display: 'flex', gap: 'var(--spacing-4)', fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                                                <span>📧 {contact.email}</span>
                                                {contact.slackId && <span>💬 {contact.slackId}</span>}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={onClose}>Close</button>
                </div>
            </div>
        </div>
    );
}
