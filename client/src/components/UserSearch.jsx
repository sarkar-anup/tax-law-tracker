// UserSearch - searchable user input with autocomplete
import { useState, useEffect, useRef } from 'react';
import api from '../services/api';

export default function UserSearch({
    value,
    onChange,
    placeholder = 'Search by name or email...',
    excludeIds = [],
    multiSelect = false,
    selectedUsers = [],
    onMultiChange
}) {
    const [query, setQuery] = useState('');
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [loading, setLoading] = useState(false);
    const wrapperRef = useRef(null);

    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);
            try {
                const data = await api.getAllUsers();
                setUsers(data);
            } catch (error) {
                console.error('Failed to fetch users:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, []);

    useEffect(() => {
        if (query.length > 0) {
            const filtered = users.filter(u =>
                !excludeIds.includes(u.id) &&
                !selectedUsers.some(s => s.id === u.id) &&
                (u.name.toLowerCase().includes(query.toLowerCase()) ||
                    u.email.toLowerCase().includes(query.toLowerCase()))
            );
            setFilteredUsers(filtered);
            setShowDropdown(true);
        } else {
            setFilteredUsers([]);
            setShowDropdown(false);
        }
    }, [query, users, excludeIds, selectedUsers]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (user) => {
        if (multiSelect) {
            onMultiChange([...selectedUsers, user]);
            setQuery('');
        } else {
            onChange(user.id);
            setQuery(user.name);
        }
        setShowDropdown(false);
    };

    const handleRemove = (userId) => {
        onMultiChange(selectedUsers.filter(u => u.id !== userId));
    };

    const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';

    return (
        <div ref={wrapperRef} style={{ position: 'relative' }}>
            {multiSelect && selectedUsers.length > 0 && (
                <div className="tag-container" style={{ marginBottom: 'var(--spacing-2)' }}>
                    {selectedUsers.map(user => (
                        <span key={user.id} className="tag">
                            {user.name}
                            <span className="tag-remove" onClick={() => handleRemove(user.id)}>×</span>
                        </span>
                    ))}
                </div>
            )}

            <input
                type="text"
                className="form-input"
                placeholder={placeholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => query.length > 0 && setShowDropdown(true)}
            />

            {showDropdown && filteredUsers.length > 0 && (
                <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--gray-200)',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-lg)',
                    maxHeight: '200px',
                    overflowY: 'auto',
                    zIndex: 100
                }}>
                    {filteredUsers.map(user => (
                        <div
                            key={user.id}
                            onClick={() => handleSelect(user)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--spacing-3)',
                                padding: 'var(--spacing-3) var(--spacing-4)',
                                cursor: 'pointer',
                                borderBottom: '1px solid var(--gray-100)',
                                transition: 'background var(--transition-fast)'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.background = 'var(--gray-50)'}
                            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                            <div className="avatar avatar-sm">{getInitials(user.name)}</div>
                            <div>
                                <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{user.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{user.email}</div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showDropdown && filteredUsers.length === 0 && query.length > 0 && !loading && (
                <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--gray-200)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--spacing-4)',
                    color: 'var(--gray-500)',
                    fontSize: '0.875rem',
                    textAlign: 'center'
                }}>
                    No users found
                </div>
            )}
        </div>
    );
}
