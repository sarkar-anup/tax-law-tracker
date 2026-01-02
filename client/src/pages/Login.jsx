// Login page - simplified with just access type toggle
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FileText, User, Shield } from 'lucide-react';

export default function Login() {
    const navigate = useNavigate();
    const { login, fetchAvailableUsers, availableUsers, isAuthenticated } = useAuth();
    const [userType, setUserType] = useState('normal');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isAuthenticated) {
            navigate('/dashboard', { replace: true });
        }
    }, [isAuthenticated, navigate]);

    useEffect(() => {
        fetchAvailableUsers();
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // For demo: pick first user based on type (or could be first privileged user)
        const targetUser = userType === 'privileged'
            ? availableUsers.find(u => u.isPrivileged) || availableUsers[0]
            : availableUsers.find(u => !u.isPrivileged) || availableUsers[0];

        if (!targetUser) {
            setError('No users available. Please run database seeder.');
            setLoading(false);
            return;
        }

        const result = await login(targetUser.id, userType);

        if (result.success) {
            navigate('/dashboard', { replace: true });
        } else {
            setError(result.error || 'Login failed');
        }

        setLoading(false);
    };

    return (
        <div className="login-page" style={{ background: 'linear-gradient(135deg, #002447 0%, #006FCF 100%)' }}>
            <div className="login-card">
                <div className="login-logo">
                    <div
                        style={{
                            width: '80px',
                            height: '80px',
                            background: 'linear-gradient(135deg, #006FCF 0%, #003D75 100%)',
                            borderRadius: 'var(--radius-xl)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '2.5rem',
                            margin: '0 auto',
                            boxShadow: 'var(--shadow-lg)',
                            color: 'white'
                        }}
                    >
                        <FileText size={40} />
                    </div>
                </div>

                <h1 className="login-title">Tax Law Tracker</h1>
                <p className="login-subtitle">
                    American Express - Global Tax Compliance
                </p>

                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label className="form-label">Select Access Type</label>
                        <div style={{ display: 'flex', gap: 'var(--spacing-4)' }}>
                            <label
                                style={{
                                    flex: 1,
                                    padding: 'var(--spacing-5)',
                                    background: userType === 'normal' ? 'var(--primary-50)' : 'var(--gray-50)',
                                    border: `2px solid ${userType === 'normal' ? 'var(--primary-500)' : 'var(--gray-200)'}`,
                                    borderRadius: 'var(--radius-lg)',
                                    cursor: 'pointer',
                                    transition: 'all var(--transition-fast)',
                                    textAlign: 'center'
                                }}
                            >
                                <input
                                    type="radio"
                                    name="userType"
                                    value="normal"
                                    checked={userType === 'normal'}
                                    onChange={(e) => setUserType(e.target.value)}
                                    disabled={loading}
                                    style={{ display: 'none' }}
                                />
                                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--spacing-2)' }}>
                                    <User size={32} className={userType === 'normal' ? 'text-primary-600' : 'text-gray-400'} />
                                </div>
                                <div style={{ fontWeight: 600, marginBottom: 'var(--spacing-1)' }}>Normal User</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                                    Standard access, requires reviewer approval
                                </div>
                            </label>

                            <label
                                style={{
                                    flex: 1,
                                    padding: 'var(--spacing-5)',
                                    background: userType === 'privileged' ? 'var(--warning-50)' : 'var(--gray-50)',
                                    border: `2px solid ${userType === 'privileged' ? 'var(--warning-500)' : 'var(--gray-200)'}`,
                                    borderRadius: 'var(--radius-lg)',
                                    cursor: 'pointer',
                                    transition: 'all var(--transition-fast)',
                                    textAlign: 'center'
                                }}
                            >
                                <input
                                    type="radio"
                                    name="userType"
                                    value="privileged"
                                    checked={userType === 'privileged'}
                                    onChange={(e) => setUserType(e.target.value)}
                                    disabled={loading}
                                    style={{ display: 'none' }}
                                />
                                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--spacing-2)' }}>
                                    <Shield size={32} className={userType === 'privileged' ? 'text-warning-600' : 'text-gray-400'} />
                                </div>
                                <div style={{ fontWeight: 600, marginBottom: 'var(--spacing-1)' }}>
                                    Privileged User
                                </div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                                    Can self-approve changes
                                </div>
                            </label>
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: 'var(--spacing-3)', textAlign: 'center' }}>
                            This simulates SailPoint IIQ access levels for demo purposes
                        </p>
                    </div>

                    {error && (
                        <div style={{
                            padding: 'var(--spacing-3)',
                            background: 'var(--error-50)',
                            color: 'var(--error-600)',
                            borderRadius: 'var(--radius-md)',
                            fontSize: '0.875rem',
                            marginBottom: 'var(--spacing-4)'
                        }}>
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary btn-lg w-full"
                        disabled={loading}
                        style={{ background: 'linear-gradient(135deg, #006FCF 0%, #003D75 100%)' }}
                    >
                        {loading ? 'Signing in...' : 'Sign In to Tax Law Tracker'}
                    </button>
                </form>

                <div style={{ marginTop: 'var(--spacing-6)', textAlign: 'center', fontSize: '0.75rem', color: 'var(--gray-400)' }}>
                    © 2026 American Express Company. All rights reserved.
                </div>
            </div>
        </div>
    );
}
