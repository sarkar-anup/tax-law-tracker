// Alert Subscription page
import { useState, useEffect } from 'react';
import api from '../services/api';
import { JURISDICTIONS, DOMAINS } from '../utils/constants';

export default function AlertSubscription() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [subscription, setSubscription] = useState({
        liveChanges: true,
        aboutToGoLive: true,
        jurisdictions: [],
        domains: []
    });

    useEffect(() => {
        fetchSubscription();
    }, []);

    const fetchSubscription = async () => {
        try {
            const data = await api.getSubscription();
            setSubscription(data);
        } catch (error) {
            console.error('Failed to fetch subscription:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = (field) => {
        setSubscription(prev => ({ ...prev, [field]: !prev[field] }));
    };

    const handleItemToggle = (type, item) => {
        setSubscription(prev => ({
            ...prev,
            [type]: prev[type].includes(item)
                ? prev[type].filter(i => i !== item)
                : [...prev[type], item]
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await api.updateSubscription(subscription);
            alert('Subscription saved!');
        } catch (error) {
            console.error('Failed to save:', error);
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
                    <h1 className="page-title">Alert Subscription</h1>
                    <p className="page-subtitle">Configure email notifications for Tax Law Changes</p>
                </div>
            </div>

            <div className="card" style={{ maxWidth: '800px' }}>
                <div className="card-body">
                    <h3 style={{ marginBottom: 'var(--spacing-4)' }}>Alert Types</h3>

                    <div style={{ padding: 'var(--spacing-4)', background: 'var(--gray-50)', borderRadius: 'var(--radius-lg)', marginBottom: 'var(--spacing-3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ fontWeight: 600 }}>Live Changes</div>
                            <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>Get notified when changes go live</div>
                        </div>
                        <label className="toggle">
                            <input type="checkbox" checked={subscription.liveChanges} onChange={() => handleToggle('liveChanges')} />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>

                    <div style={{ padding: 'var(--spacing-4)', background: 'var(--gray-50)', borderRadius: 'var(--radius-lg)', marginBottom: 'var(--spacing-6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ fontWeight: 600 }}>About to Go Live</div>
                            <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>Get notified about changes going live within 90 days</div>
                        </div>
                        <label className="toggle">
                            <input type="checkbox" checked={subscription.aboutToGoLive} onChange={() => handleToggle('aboutToGoLive')} />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>

                    <hr style={{ margin: 'var(--spacing-6) 0', border: 'none', borderTop: '1px solid var(--gray-200)' }} />

                    <h3 style={{ marginBottom: 'var(--spacing-3)' }}>Jurisdictions</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--spacing-3)', marginBottom: 'var(--spacing-6)' }}>
                        {JURISDICTIONS.map(j => (
                            <label key={j} className="checkbox">
                                <input type="checkbox" checked={subscription.jurisdictions.includes(j)} onChange={() => handleItemToggle('jurisdictions', j)} />
                                {j}
                            </label>
                        ))}
                    </div>

                    <hr style={{ margin: 'var(--spacing-6) 0', border: 'none', borderTop: '1px solid var(--gray-200)' }} />

                    <h3 style={{ marginBottom: 'var(--spacing-3)' }}>Domains</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--spacing-3)', marginBottom: 'var(--spacing-6)' }}>
                        {DOMAINS.map(d => (
                            <label key={d} className="checkbox">
                                <input type="checkbox" checked={subscription.domains.includes(d)} onChange={() => handleItemToggle('domains', d)} />
                                {d}
                            </label>
                        ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-3)' }}>
                        <button className="btn btn-secondary" onClick={fetchSubscription}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                            {saving ? 'Saving...' : '💾 Save Subscription'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
