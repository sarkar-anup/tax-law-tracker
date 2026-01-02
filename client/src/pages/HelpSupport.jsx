// Help & Support Page
import { useState } from 'react';
import { Mail, Slack, LifeBuoy, ChevronRight, FileText, CheckCircle, Bell, Search, MessageCircle } from 'lucide-react';

export default function HelpSupport() {
    const [activeTab, setActiveTab] = useState('getting-started');

    // Hardcoded support contacts for display
    const SUPPORT_CONTACTS = [
        {
            name: 'Sarah Jenkins',
            designation: 'Tax Tech Lead',
            email: 'sarah.jenkins@example.com',
            slack: '@sarah.j',
            avatarColor: '#e0f2fe', // light blue
            textColor: '#0369a1'
        },
        {
            name: 'Michael Chen',
            designation: 'Compliance Officer',
            email: 'michael.chen@example.com',
            slack: '@m.chen',
            avatarColor: '#f0fdf4', // light green
            textColor: '#15803d'
        },
        {
            name: 'Priya Patel',
            designation: 'System Administrator',
            email: 'priya.patel@example.com',
            slack: '@priya.admin',
            avatarColor: '#faf5ff', // light purple
            textColor: '#7e22ce'
        }
    ];

    const GUIDE_TABS = [
        { id: 'getting-started', label: 'Getting Started', icon: <LifeBuoy size={18} /> },
        { id: 'tracking', label: 'Tracking & Search', icon: <Search size={18} /> },
        { id: 'submitting', label: 'Submitting Changes', icon: <FileText size={18} /> },
        { id: 'reviews', label: 'Approvals', icon: <CheckCircle size={18} /> },
        { id: 'notifications', label: 'Alerts', icon: <Bell size={18} /> }
    ];

    const getInitials = (name) => name.split(' ').map(n => n[0]).join('');

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Help & Support</h1>
                    <p className="page-subtitle">Detailed guides and direct support for the Tax Law Tracker</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 350px', gap: 'var(--spacing-6)' }}>
                {/* Main Content - User Guide */}
                <div className="card">
                    <div className="card-header" style={{ borderBottom: '1px solid var(--gray-200)', padding: 0 }}>
                        <div style={{ display: 'flex', overflowX: 'auto' }}>
                            {GUIDE_TABS.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        padding: 'var(--spacing-4) var(--spacing-6)',
                                        border: 'none',
                                        background: activeTab === tab.id ? 'white' : 'var(--gray-50)',
                                        color: activeTab === tab.id ? 'var(--primary-600)' : 'var(--gray-600)',
                                        borderBottom: activeTab === tab.id ? '2px solid var(--primary-600)' : '2px solid transparent',
                                        cursor: 'pointer',
                                        fontWeight: 500,
                                        fontSize: '0.875rem',
                                        transition: 'all 0.2s',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    {tab.icon}
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="card-body" style={{ minHeight: '500px' }}>
                        {activeTab === 'getting-started' && (
                            <div className="animate-fade-in">
                                <h3 style={{ marginBottom: 'var(--spacing-4)', color: 'var(--gray-800)' }}>Welcome to Tax Law Tracker</h3>
                                <p style={{ marginBottom: 'var(--spacing-6)', color: 'var(--gray-600)', lineHeight: 1.6 }}>
                                    The Tax Law Tracker is the Global Tax Office's centralized platform for monitoring regulatory changes. This guide provides step-by-step instructions to help you maximize your productivity.
                                </p>

                                <div style={{ marginBottom: 'var(--spacing-6)' }}>
                                    <h4 style={{ marginBottom: 'var(--spacing-3)', fontWeight: 600 }}>Core Capabilities</h4>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-4)' }}>
                                        <div style={{ padding: 'var(--spacing-4)', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)' }}>
                                            <div style={{ fontWeight: 600, marginBottom: '4px' }}>🔍 Monitor</div>
                                            <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>Track tax law changes across all key jurisdictions in real-time.</div>
                                        </div>
                                        <div style={{ padding: 'var(--spacing-4)', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)' }}>
                                            <div style={{ fontWeight: 600, marginBottom: '4px' }}>📝 Collaborate</div>
                                            <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>Submit findings, assign reviewers, and mention colleagues for awareness.</div>
                                        </div>
                                    </div>
                                </div>

                                <h4 style={{ marginBottom: 'var(--spacing-3)', fontWeight: 600 }}>Navigation Overview</h4>
                                <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 'var(--spacing-3)' }}>
                                    <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                                        <div style={{ minWidth: '80px', fontWeight: 600, fontSize: '0.875rem' }}>Dashboard</div>
                                        <div style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>Your landing page. View high-level metrics and a feed of the latest changes.</div>
                                    </li>
                                    <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                                        <div style={{ minWidth: '80px', fontWeight: 600, fontSize: '0.875rem' }}>My Tracker</div>
                                        <div style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>A personalized view showing items you created, are reviewing, or were mentioned in.</div>
                                    </li>
                                    <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                                        <div style={{ minWidth: '80px', fontWeight: 600, fontSize: '0.875rem' }}>Add New</div>
                                        <div style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>The intake form for logging new regulatory updates.</div>
                                    </li>
                                </ul>
                            </div>
                        )}

                        {activeTab === 'tracking' && (
                            <div className="animate-fade-in">
                                <h3 style={{ marginBottom: 'var(--spacing-4)' }}>Tracking & Searching</h3>
                                <p style={{ marginBottom: 'var(--spacing-6)', color: 'var(--gray-600)', lineHeight: 1.6 }}>
                                    Efficiently find the information you need using our advanced filtering and search capabilities.
                                </p>

                                <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
                                    <div>
                                        <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 'var(--spacing-2)', fontWeight: 600 }}>
                                            <div style={{ width: '24px', height: '24px', background: 'var(--primary-100)', color: 'var(--primary-700)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>1</div>
                                            Using Filters
                                        </h4>
                                        <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginLeft: '32px' }}>
                                            Located at the top of the Dashboard and My Tracker pages.
                                            <ul style={{ marginTop: '8px', listStyleType: 'disc', paddingLeft: '20px' }}>
                                                <li><strong>Jurisdiction:</strong> Filter by region (e.g., US, UK, APAC).</li>
                                                <li><strong>Status:</strong> View only 'Approved', 'Under Review', or 'Draft' items.</li>
                                                <li><strong>Date Range:</strong> Narrow down to changes published within a specific timeframe.</li>
                                            </ul>
                                        </p>
                                    </div>

                                    <div>
                                        <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 'var(--spacing-2)', fontWeight: 600 }}>
                                            <div style={{ width: '24px', height: '24px', background: 'var(--primary-100)', color: 'var(--primary-700)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>2</div>
                                            Global Search
                                        </h4>
                                        <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem', marginLeft: '32px' }}>
                                            The search bar checks multiple fields simultaneously:
                                            <br />
                                            <code style={{ background: 'var(--gray-100)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem' }}>Title</code>
                                            <code style={{ background: 'var(--gray-100)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem', marginLeft: '4px' }}>Law Section</code>
                                            <code style={{ background: 'var(--gray-100)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem', marginLeft: '4px' }}>Summary</code>
                                        </p>
                                    </div>

                                    <div style={{ padding: 'var(--spacing-4)', background: 'var(--info-50)', borderRadius: 'var(--radius-md)', border: '1px solid var(--info-100)', display: 'flex', gap: '12px' }}>
                                        <div style={{ color: 'var(--info-600)' }}><LifeBuoy size={20} /></div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--info-800)' }}>
                                            <strong>Did you know?</strong> You can combine filters (e.g., "US" + "Corporate Tax") with a search term for precise results.
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'submitting' && (
                            <div className="animate-fade-in">
                                <h3 style={{ marginBottom: 'var(--spacing-4)' }}>Submitting Changes</h3>
                                <p style={{ marginBottom: 'var(--spacing-6)', color: 'var(--gray-600)' }}>
                                    Follow this standard procedure to ensure high-quality data entry.
                                </p>

                                <div style={{ borderLeft: '3px solid var(--gray-200)', paddingLeft: 'var(--spacing-4)', display: 'grid', gap: 'var(--spacing-6)' }}>
                                    <div>
                                        <h4 style={{ fontWeight: 600, color: 'var(--primary-700)' }}>Step 1: Basic Information</h4>
                                        <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginTop: '4px' }}>
                                            Fill in the <strong>Title</strong>, <strong>Jurisdiction</strong>, and <strong>Change Type</strong>. Be concise but descriptive in the Title.
                                        </p>
                                    </div>
                                    <div>
                                        <h4 style={{ fontWeight: 600, color: 'var(--primary-700)' }}>Step 2: Detailed Analysis</h4>
                                        <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginTop: '4px' }}>
                                            <strong>Law Section:</strong> Cite the specific code/regulation (e.g., "IRC §163(j)").
                                            <br />
                                            <strong>Summary:</strong> Provide a plain-English explanation of the change.
                                            <br />
                                            <strong>Action Required:</strong> Note any immediate compliance steps.
                                        </p>
                                    </div>
                                    <div>
                                        <h4 style={{ fontWeight: 600, color: 'var(--primary-700)' }}>Step 3: Attachments (New!)</h4>
                                        <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginTop: '4px' }}>
                                            You can now upload source documents directly.
                                            <br />
                                            - Supported formats: PDF, DOCX, XLSX, PNG.
                                            <br />
                                            - Max size: 10MB per file.
                                        </p>
                                    </div>
                                    <div>
                                        <h4 style={{ fontWeight: 600, color: 'var(--primary-700)' }}>Step 4: Mentions & Review</h4>
                                        <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginTop: '4px' }}>
                                            <strong>Reviewer:</strong> Assign a peer or manager to verify your entry.
                                            <br />
                                            <strong>Mentions:</strong> Tag colleagues (e.g., Regional Heads) who need to be aware immediately. They will receive an email notification.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'reviews' && (
                            <div className="animate-fade-in">
                                <h3 style={{ marginBottom: 'var(--spacing-4)' }}>Review & Approval Workflow</h3>
                                <p style={{ marginBottom: 'var(--spacing-6)', color: 'var(--gray-600)' }}>
                                    The system enforces a 4-eye check principle for data integrity.
                                </p>

                                <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--spacing-4)', padding: 'var(--spacing-4)', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)' }}>
                                        <div style={{ marginTop: '4px', color: 'var(--warning-500)' }}><CheckCircle size={20} /></div>
                                        <div>
                                            <h4 style={{ fontWeight: 600 }}>Submission</h4>
                                            <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                                                When you submit a change, its status becomes <strong>Draft</strong> or <strong>Under Review</strong> depending on whether you saved or submitted.
                                            </p>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--spacing-4)', padding: 'var(--spacing-4)', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)' }}>
                                        <div style={{ marginTop: '4px', color: 'var(--primary-500)' }}><CheckCircle size={20} /></div>
                                        <div>
                                            <h4 style={{ fontWeight: 600 }}>Reviewer Action</h4>
                                            <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                                                The assigned reviewer receives a notification. They can:
                                                <ul style={{ listStyleType: 'circle', paddingLeft: '20px', marginTop: '4px' }}>
                                                    <li><strong>Approve:</strong> Validates the data; status becomes 'Approved'.</li>
                                                    <li><strong>Reject:</strong> Sends it back with comments for revision.</li>
                                                </ul>
                                            </p>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--spacing-4)', padding: 'var(--spacing-4)', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)' }}>
                                        <div style={{ marginTop: '4px', color: 'var(--success-500)' }}><CheckCircle size={20} /></div>
                                        <div>
                                            <h4 style={{ fontWeight: 600 }}>Self-Approval</h4>
                                            <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                                                Privileged users (Admins/Managers) can use the <strong>Self-Approve</strong> checkbox to bypass the peer review for urgent or minor updates. These are marked with a shield icon.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'notifications' && (
                            <div className="animate-fade-in">
                                <h3 style={{ marginBottom: 'var(--spacing-4)' }}>Managing Notifications</h3>
                                <p style={{ marginBottom: 'var(--spacing-6)', color: 'var(--gray-600)' }}>
                                    Control how and when you are notified to avoid inbox clutter.
                                </p>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-6)' }}>
                                    <div style={{ border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-5)' }}>
                                        <div style={{ marginBottom: 'var(--spacing-3)', color: 'var(--primary-600)' }}><Bell size={24} /></div>
                                        <h4 style={{ marginBottom: 'var(--spacing-2)', fontWeight: 600 }}>Automatic Alerts</h4>
                                        <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                                            You are automatically subscribed to:
                                            <br />• Items you create
                                            <br />• Items assigned to you for review
                                            <br />• Threads you are mentioned in
                                        </p>
                                    </div>

                                    <div style={{ border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-5)' }}>
                                        <div style={{ marginBottom: 'var(--spacing-3)', color: 'var(--primary-600)' }}><Mail size={24} /></div>
                                        <h4 style={{ marginBottom: 'var(--spacing-2)', fontWeight: 600 }}>Custom Subscriptions</h4>
                                        <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                                            Go to the <strong>Alert Subscription</strong> page to opt-in for broader updates, such as "All UK Changes" or "All Corporate Tax Updates".
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar - Specific Contacts */}
                <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--spacing-4)' }}>
                        Support Team
                    </h3>

                    <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
                        {SUPPORT_CONTACTS.map((person, i) => (
                            <div key={i} className="card" style={{ transition: 'transform 0.2s', cursor: 'default' }}>
                                <div className="card-body" style={{ padding: 'var(--spacing-4)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)', marginBottom: 'var(--spacing-3)' }}>
                                        <div style={{
                                            width: '40px', height: '40px',
                                            background: person.avatarColor,
                                            color: person.textColor,
                                            borderRadius: '50%',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontWeight: 'bold', fontSize: '1rem'
                                        }}>
                                            {getInitials(person.name)}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600, color: 'var(--gray-900)' }}>{person.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{person.designation}</div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gap: '8px' }}>
                                        <a href={`mailto:${person.email}`} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--gray-600)', fontSize: '0.875rem', textDecoration: 'none' }}>
                                            <Mail size={14} />
                                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{person.email}</span>
                                        </a>
                                        <a href="#" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--gray-600)', fontSize: '0.875rem', textDecoration: 'none' }}>
                                            <Slack size={14} />
                                            <span>{person.slack}</span>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="card" style={{ marginTop: 'var(--spacing-6)', background: 'var(--primary-50)', border: '1px solid var(--primary-100)' }}>
                        <div className="card-body">
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 'var(--spacing-2)', color: 'var(--primary-800)' }}>
                                <MessageCircle size={18} /> Feedback
                            </h4>
                            <p style={{ fontSize: '0.875rem', color: 'var(--primary-700)', marginBottom: 'var(--spacing-3)' }}>
                                Have a feature request or found a bug? Let us know directly.
                            </p>
                            <a href="mailto:feedback@taxlawtracker.com" className="btn btn-sm btn-outline-primary" style={{ width: '100%', justifyContent: 'center' }}>
                                Submit Feedback
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
