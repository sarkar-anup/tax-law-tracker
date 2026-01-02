// Email service - logs emails to console for now
// Ready for future SMTP/Okta integration

class EmailService {
    /**
     * Send notification to reviewer when change is submitted
     */
    static sendReviewerNotification(reviewer, change, creator) {
        console.log('\n' + '='.repeat(60));
        console.log('📧 EMAIL NOTIFICATION - Review Request');
        console.log('='.repeat(60));
        console.log(`TO: ${reviewer.email}`);
        console.log(`CC: ${creator.email}`);
        console.log(`SUBJECT: New Tax Law Change Requires Your Review - ${change.changeId}`);
        console.log('-'.repeat(60));
        console.log(`
Dear ${reviewer.name},

A new tax law change has been submitted for your review.

Change Details:
- ID: ${change.changeId}
- Title: ${change.title}
- Jurisdiction: ${change.jurisdiction}
- Domain: ${change.domain}
- Published Date: ${change.publishedDate}

Submitted by: ${creator.name} (${creator.email})

Please review this change at your earliest convenience.

🔗 View Change: http://localhost:3001/changes/${change.id}

Best regards,
Tax Law Tracker
    `);
        console.log('='.repeat(60) + '\n');
    }

    /**
     * Send notification to mentioned colleagues
     */
    static sendMentionNotification(mentionedUser, change, creator) {
        console.log('\n' + '='.repeat(60));
        console.log('📧 EMAIL NOTIFICATION - You were mentioned');
        console.log('='.repeat(60));
        console.log(`TO: ${mentionedUser.email}`);
        console.log(`SUBJECT: You were mentioned in Tax Law Change - ${change.changeId}`);
        console.log('-'.repeat(60));
        console.log(`
Dear ${mentionedUser.name},

${creator.name} has mentioned you in a tax law change.

Change Details:
- ID: ${change.changeId}
- Title: ${change.title}
- Jurisdiction: ${change.jurisdiction}
- Domain: ${change.domain}

This change will now appear in your Tracker.

🔗 View Change: http://localhost:3001/changes/${change.id}

Best regards,
Tax Law Tracker
    `);
        console.log('='.repeat(60) + '\n');
    }

    /**
     * Send share notification
     */
    static sendShareNotification(recipient, change, sender) {
        console.log('\n' + '='.repeat(60));
        console.log('📧 EMAIL NOTIFICATION - Shared Change');
        console.log('='.repeat(60));
        console.log(`TO: ${recipient.email}`);
        console.log(`SUBJECT: Tax Law Change Shared With You - ${change.changeId}`);
        console.log('-'.repeat(60));
        console.log(`
Dear ${recipient.name},

${sender.name} has shared a tax law change with you.

Change Details:
- ID: ${change.changeId}
- Title: ${change.title}
- Jurisdiction: ${change.jurisdiction}
- Domain: ${change.domain}
- Status: ${change.status}
- Published Date: ${change.publishedDate}
${change.effectiveDate ? `- Effective Date: ${change.effectiveDate}` : ''}

Summary:
${change.summary}

🔗 View Full Details: http://localhost:3001/changes/${change.id}

Best regards,
Tax Law Tracker
    `);
        console.log('='.repeat(60) + '\n');
    }

    /**
     * Send subscription alert for live/upcoming changes
     */
    static sendSubscriptionAlert(user, changes, alertType) {
        console.log('\n' + '='.repeat(60));
        console.log(`📧 EMAIL NOTIFICATION - ${alertType === 'live' ? 'Live Changes' : 'Upcoming Changes'} Alert`);
        console.log('='.repeat(60));
        console.log(`TO: ${user.email}`);
        console.log(`SUBJECT: Tax Law Changes ${alertType === 'live' ? 'Now Live' : 'Going Live Soon'}`);
        console.log('-'.repeat(60));
        console.log(`
Dear ${user.name},

The following tax law changes ${alertType === 'live' ? 'are now live' : 'will be going live within 90 days'}:

${changes.map(c => `
• ${c.changeId}: ${c.title}
  Jurisdiction: ${c.jurisdiction} | Domain: ${c.domain}
  ${alertType === 'live' ? `Live since: ${c.effectiveDate}` : `Effective: ${c.effectiveDate}`}
  🔗 View: http://localhost:3001/changes/${c.id}
`).join('\n')}

Best regards,
Tax Law Tracker
    `);
        console.log('='.repeat(60) + '\n');
    }

    /**
     * Send status update notification
     */
    static sendStatusUpdateNotification(user, change, newStatus, updatedBy) {
        console.log('\n' + '='.repeat(60));
        console.log('📧 EMAIL NOTIFICATION - Status Update');
        console.log('='.repeat(60));
        console.log(`TO: ${user.email}`);
        console.log(`SUBJECT: Tax Law Change Status Updated - ${change.changeId}`);
        console.log('-'.repeat(60));
        console.log(`
Dear ${user.name},

The status of tax law change ${change.changeId} has been updated.

Change: ${change.title}
New Status: ${newStatus}
Updated by: ${updatedBy.name}

🔗 View Change: http://localhost:3001/changes/${change.id}

Best regards,
Tax Law Tracker
    `);
        console.log('='.repeat(60) + '\n');
    }
}

module.exports = EmailService;
