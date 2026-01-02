// Changes routes - CRUD for tax law changes
const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const {
    TaxChange, User, Mention, EntityImpacted,
    EditHistory, Attachment, sequelize
} = require('../models');
const { authMiddleware, requireOwnership, requireReviewerAccess } = require('../middleware/auth');
const EmailService = require('../services/emailService');
const upload = require('../middleware/upload');
const StorageService = require('../services/storageService');

// Helper to generate next change ID
async function generateChangeId() {
    const lastChange = await TaxChange.findOne({
        order: [['id', 'DESC']]
    });
    const nextNum = lastChange ? parseInt(lastChange.changeId.split('-')[1]) + 1 : 21;
    return `TL-${nextNum}`;
}

// GET /api/changes - List changes with filters
router.get('/', authMiddleware, async (req, res) => {
    try {
        const {
            view = 'all', // 'my' or 'all'
            jurisdiction,
            domain,
            status,
            search,
            page = 1,
            limit = 10
        } = req.query;

        const where = {};

        // My Changes vs All Changes
        if (view === 'my') {
            where.createdBy = req.user.id;
        }

        // Filters
        if (jurisdiction && jurisdiction !== 'All Jurisdictions') {
            where.jurisdiction = jurisdiction;
        }
        if (domain && domain !== 'All Domains') {
            where.domain = domain;
        }
        if (status && status !== 'All Statuses') {
            where.status = status;
        }
        if (search) {
            where[Op.or] = [
                { title: { [Op.like]: `%${search}%` } },
                { changeId: { [Op.like]: `%${search}%` } }
            ];
        }

        const offset = (page - 1) * limit;

        const { count, rows: changes } = await TaxChange.findAndCountAll({
            where,
            include: [
                { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'avatarUrl'] },
                { model: User, as: 'reviewer', attributes: ['id', 'name', 'email', 'avatarUrl'] },
                { model: EntityImpacted }
            ],
            order: [['createdAt', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        res.json({
            changes,
            pagination: {
                total: count,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(count / limit)
            }
        });
    } catch (error) {
        console.error('Get changes error:', error);
        res.status(500).json({ error: 'Failed to fetch changes' });
    }
});

// GET /api/changes/stats - Get statistics for dashboard
router.get('/stats', authMiddleware, async (req, res) => {
    try {
        const { view = 'all' } = req.query;
        const where = view === 'my' ? { createdBy: req.user.id } : {};

        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

        const [total, pendingReview, approved, upcoming, live] = await Promise.all([
            TaxChange.count({ where }),
            TaxChange.count({ where: { ...where, status: 'Under Review' } }),
            TaxChange.count({ where: { ...where, status: 'Approved' } }), // Approved status count
            TaxChange.count({ // Upcoming: Approved AND effective within 30 days
                where: {
                    ...where,
                    status: 'Approved',
                    effectiveDate: {
                        [Op.lte]: thirtyDaysFromNow,
                        [Op.gte]: new Date() // Optional: Only future dates? User said "within", usually implies upcoming.
                    }
                }
            }),
            TaxChange.count({ where: { ...where, status: 'Live' } })
        ]);

        res.json({
            total,
            pendingReview,
            approved,
            upcoming,
            live
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// GET /api/changes/review-queue - Get changes assigned to user for review
router.get('/review-queue', authMiddleware, async (req, res) => {
    try {
        const { jurisdiction, domain, status, search } = req.query;

        const where = {
            reviewerId: req.user.id,
            status: { [Op.in]: ['Under Review', 'Needs Re-verification'] }
        };

        if (jurisdiction && jurisdiction !== 'All Jurisdictions') {
            where.jurisdiction = jurisdiction;
        }
        if (domain && domain !== 'All Domains') {
            where.domain = domain;
        }
        if (status && status !== 'All Statuses') {
            where.status = status;
        }
        if (search) {
            where[Op.or] = [
                { title: { [Op.like]: `%${search}%` } },
                { changeId: { [Op.like]: `%${search}%` } }
            ];
        }

        const changes = await TaxChange.findAll({
            where,
            include: [
                { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'avatarUrl'] },
                { model: EntityImpacted }
            ],
            order: [['createdAt', 'DESC']]
        });

        res.json({ changes });
    } catch (error) {
        console.error('Get review queue error:', error);
        res.status(500).json({ error: 'Failed to fetch review queue' });
    }
});

// GET /api/changes/tracker - Get changes where user is mentioned
router.get('/tracker', authMiddleware, async (req, res) => {
    try {
        const { jurisdiction, domain, status } = req.query;

        const mentions = await Mention.findAll({
            where: { userId: req.user.id },
            include: [{
                model: TaxChange,
                include: [
                    { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'avatarUrl'] },
                    { model: User, as: 'reviewer', attributes: ['id', 'name', 'email', 'avatarUrl'] },
                    { model: EntityImpacted }
                ]
            }]
        });

        let changes = mentions.map(m => m.TaxChange).filter(c => c !== null);

        // Apply filters
        if (jurisdiction && jurisdiction !== 'All Jurisdictions') {
            changes = changes.filter(c => c.jurisdiction === jurisdiction);
        }
        if (domain && domain !== 'All Domains') {
            changes = changes.filter(c => c.domain === domain);
        }
        if (status && status !== 'All Statuses') {
            changes = changes.filter(c => c.status === status);
        }

        res.json({ changes });
    } catch (error) {
        console.error('Get tracker error:', error);
        res.status(500).json({ error: 'Failed to fetch tracker' });
    }
});

// GET /api/changes/:id - Get single change details
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const change = await TaxChange.findByPk(req.params.id, {
            include: [
                { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'avatarUrl', 'designation'] },
                { model: User, as: 'reviewer', attributes: ['id', 'name', 'email', 'avatarUrl', 'designation'] },
                { model: EntityImpacted },
                { model: Attachment },
                {
                    model: Mention,
                    include: [{ model: User, attributes: ['id', 'name', 'email'] }]
                }
            ]
        });

        if (!change) {
            return res.status(404).json({ error: 'Change not found' });
        }

        // Check if current user can edit (is creator)
        const canEdit = change.createdBy === req.user.id;

        // Check if current user can review (is assigned reviewer)
        const canReview = change.reviewerId === req.user.id &&
            ['Under Review', 'Needs Re-verification'].includes(change.status);

        res.json({
            change,
            permissions: { canEdit, canReview }
        });
    } catch (error) {
        console.error('Get change error:', error);
        res.status(500).json({ error: 'Failed to fetch change' });
    }
});

// GET /api/changes/:id/history - Get edit history
router.get('/:id/history', authMiddleware, async (req, res) => {
    try {
        const history = await EditHistory.findAll({
            where: { changeId: req.params.id },
            include: [{ model: User, as: 'editor', attributes: ['id', 'name', 'email', 'avatarUrl'] }],
            order: [['editedAt', 'DESC']]
        });

        res.json({ history });
    } catch (error) {
        console.error('Get history error:', error);
        res.status(500).json({ error: 'Failed to fetch edit history' });
    }
});

// POST /api/changes - Create new change
router.post('/', authMiddleware, upload.array('attachments'), async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        // Parse JSON fields from formData
        const parseField = (field) => {
            try {
                return typeof field === 'string' ? JSON.parse(field) : field;
            } catch (e) {
                return field;
            }
        };

        const {
            title,
            jurisdiction,
            domain,
            area,
            lawSection,
            changeType,
            summary,
            actionRequired,
            sourceUrl,
            publishedDate,
            effectiveDate,
            reviewerId,
            comments,
            selfApprove
        } = req.body;

        const entitiesImpacted = parseField(req.body.entitiesImpacted);
        const mentionedUserIds = parseField(req.body.mentionedUserIds) || [];

        // Validate mandatory fields
        const missingFields = [];
        if (!title) missingFields.push('title');
        if (!jurisdiction) missingFields.push('jurisdiction');
        if (!domain) missingFields.push('domain');
        if (!changeType) missingFields.push('changeType');
        if (!summary) missingFields.push('summary');
        if (!entitiesImpacted || entitiesImpacted.length === 0) missingFields.push('entitiesImpacted');
        if (!sourceUrl) missingFields.push('sourceUrl');
        if (!publishedDate) missingFields.push('publishedDate');

        if (missingFields.length > 0) {
            await transaction.rollback();
            return res.status(400).json({
                error: 'Missing required fields',
                missingFields
            });
        }

        const changeId = await generateChangeId();

        // Determine initial status
        let status = 'Draft';
        const isSelfApprove = selfApprove === 'true' || selfApprove === true;

        if (isSelfApprove && req.user.isPrivileged) {
            status = 'Live'; // Or 'Approved' depending on business logic, sticking to previous Live logic
        } else if (reviewerId) {
            status = 'Under Review';
        }

        // Create the change
        const change = await TaxChange.create({
            changeId,
            title,
            jurisdiction,
            domain,
            area,
            lawSection,
            changeType,
            summary,
            actionRequired,
            sourceUrl,
            publishedDate,
            effectiveDate,
            status,
            createdBy: req.user.id,
            reviewerId: isSelfApprove ? null : reviewerId,
            comments
        }, { transaction });

        // Create entities impacted
        if (entitiesImpacted && entitiesImpacted.length > 0) {
            await EntityImpacted.bulkCreate(
                entitiesImpacted.map(name => ({ changeId: change.id, entityName: name })),
                { transaction }
            );
        }

        // Create mentions
        if (mentionedUserIds && mentionedUserIds.length > 0) {
            await Mention.bulkCreate(
                mentionedUserIds.map(userId => ({ changeId: change.id, userId, notified: true })),
                { transaction }
            );

            // Send mention emails
            const mentionedUsers = await User.findAll({ where: { id: mentionedUserIds } });
            for (const mentionedUser of mentionedUsers) {
                EmailService.sendMentionNotification(mentionedUser, change, req.user);
            }
        }

        // Handle Attachments
        if (req.files && req.files.length > 0) {
            const attachmentsData = [];
            for (const file of req.files) {
                const meta = await StorageService.upload(file);
                attachmentsData.push({
                    changeId: change.id,
                    fileName: meta.fileName,
                    filePath: meta.key,
                    fileSize: meta.size,
                    mimeType: meta.mimeType
                });
            }
            await Attachment.bulkCreate(attachmentsData, { transaction });
        }

        await transaction.commit();

        // Send reviewer notification
        if (reviewerId && status === 'Under Review') {
            const reviewer = await User.findByPk(reviewerId);
            if (reviewer) {
                EmailService.sendReviewerNotification(reviewer, change, req.user);
            }
        }

        res.status(201).json({
            success: true,
            change
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Create change error:', error);
        res.status(500).json({ error: 'Failed to create change' });
    }
});

// PUT /api/changes/:id - Update change (owner only)
router.put('/:id', authMiddleware, requireOwnership, upload.array('attachments'), async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const change = req.change;
        const previousValues = change.toJSON();

        // Parse JSON fields from formData
        const parseField = (field) => {
            try {
                return typeof field === 'string' ? JSON.parse(field) : field;
            } catch (e) {
                return field;
            }
        };

        const {
            title,
            jurisdiction,
            domain,
            area,
            lawSection,
            changeType,
            summary,
            actionRequired,
            sourceUrl,
            publishedDate,
            effectiveDate,
            reviewerId,
            comments,
            selfApprove
        } = req.body;

        const entitiesImpacted = parseField(req.body.entitiesImpacted);
        const mentionedUserIds = parseField(req.body.mentionedUserIds) || [];

        // If editing an approved change, require re-verification
        let newStatus = change.status;
        const isSelfApprove = selfApprove === 'true' || selfApprove === true;

        if (change.status === 'Approved' && !isSelfApprove) {
            newStatus = 'Needs Re-verification';
        } else if (change.status === 'Draft' && reviewerId) {
            newStatus = 'Under Review';
        }

        // Update the change
        await change.update({
            title: title ?? change.title,
            jurisdiction: jurisdiction ?? change.jurisdiction,
            domain: domain ?? change.domain,
            area: area ?? change.area,
            lawSection: lawSection ?? change.lawSection,
            changeType: changeType ?? change.changeType,
            summary: summary ?? change.summary,
            actionRequired: actionRequired ?? change.actionRequired,
            sourceUrl: sourceUrl ?? change.sourceUrl,
            publishedDate: publishedDate ?? change.publishedDate,
            effectiveDate: effectiveDate ?? change.effectiveDate,
            reviewerId: (isSelfApprove ? null : (reviewerId ?? change.reviewerId)),
            comments: comments ?? change.comments,
            status: newStatus
        }, { transaction });

        // Update entities if provided
        if (entitiesImpacted) {
            await EntityImpacted.destroy({ where: { changeId: change.id }, transaction });
            if (entitiesImpacted.length > 0) {
                await EntityImpacted.bulkCreate(
                    entitiesImpacted.map(name => ({ changeId: change.id, entityName: name })),
                    { transaction }
                );
            }
        }

        // Update mentions 
        // Strategy: sync (destroy all and recreate, or diff? Destroy all is easier for now)
        if (mentionedUserIds) {
            await Mention.destroy({ where: { changeId: change.id }, transaction });
            if (mentionedUserIds.length > 0) {
                await Mention.bulkCreate(
                    mentionedUserIds.map(userId => ({ changeId: change.id, userId, notified: true })),
                    { transaction }
                );
            }
            // Optimize: only notify new mentions? For now, we skip re-notifying on edit to avoid spam, or simplistic re-notify.
            // Let's notify newly mentioned users only? Too complex for this simple transaction reset.
            // We'll skip notification on edit for now or re-notify all (as per previous logic which didn't handle mentions on edit).
        }

        // Handle Attachments (Append only)
        if (req.files && req.files.length > 0) {
            const attachmentsData = [];
            for (const file of req.files) {
                const meta = await StorageService.upload(file);
                attachmentsData.push({
                    changeId: change.id,
                    fileName: meta.fileName,
                    filePath: meta.key,
                    fileSize: meta.size,
                    mimeType: meta.mimeType
                });
            }
            await Attachment.bulkCreate(attachmentsData, { transaction });
        }

        // Record edit history
        await EditHistory.create({
            changeId: change.id,
            editedBy: req.user.id,
            previousValues,
            newValues: change.toJSON(),
            editedAt: new Date()
        }, { transaction });

        await transaction.commit();

        // Notify if status changed to needs re-verification
        if (newStatus === 'Needs Re-verification' && change.reviewerId) {
            const reviewer = await User.findByPk(change.reviewerId);
            if (reviewer) {
                EmailService.sendStatusUpdateNotification(reviewer, change, newStatus, req.user);
            }
        }

        res.json({
            success: true,
            change,
            statusChanged: previousValues.status !== newStatus
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Update change error:', error);
        res.status(500).json({ error: 'Failed to update change' });
    }
});

// POST /api/changes/:id/approve - Approve a change (reviewer only)
router.post('/:id/approve', authMiddleware, async (req, res) => {
    try {
        const change = await TaxChange.findByPk(req.params.id);

        if (!change) {
            return res.status(404).json({ error: 'Change not found' });
        }

        if (change.reviewerId !== req.user.id) {
            return res.status(403).json({ error: 'Only the assigned reviewer can approve' });
        }

        if (!['Under Review', 'Needs Re-verification'].includes(change.status)) {
            return res.status(400).json({ error: 'Change is not pending review' });
        }

        await change.update({ status: 'Approved' });

        // Notify creator
        const creator = await User.findByPk(change.createdBy);
        if (creator) {
            EmailService.sendStatusUpdateNotification(creator, change, 'Approved', req.user);
        }

        res.json({ success: true, change });
    } catch (error) {
        console.error('Approve error:', error);
        res.status(500).json({ error: 'Failed to approve change' });
    }
});

// POST /api/changes/:id/reject - Reject a change (reviewer only)
router.post('/:id/reject', authMiddleware, async (req, res) => {
    try {
        const { reason } = req.body;
        const change = await TaxChange.findByPk(req.params.id);

        if (!change) {
            return res.status(404).json({ error: 'Change not found' });
        }

        if (change.reviewerId !== req.user.id) {
            return res.status(403).json({ error: 'Only the assigned reviewer can reject' });
        }

        await change.update({
            status: 'Rejected',
            comments: reason ? `${change.comments || ''}\n\nRejection reason: ${reason}` : change.comments
        });

        // Notify creator
        const creator = await User.findByPk(change.createdBy);
        if (creator) {
            EmailService.sendStatusUpdateNotification(creator, change, 'Rejected', req.user);
        }

        res.json({ success: true, change });
    } catch (error) {
        console.error('Reject error:', error);
        res.status(500).json({ error: 'Failed to reject change' });
    }
});

// POST /api/changes/:id/share - Share change via email
router.post('/:id/share', authMiddleware, async (req, res) => {
    try {
        const { recipientIds } = req.body;

        const change = await TaxChange.findByPk(req.params.id, {
            include: [
                { model: User, as: 'creator' },
                { model: EntityImpacted }
            ]
        });

        if (!change) {
            return res.status(404).json({ error: 'Change not found' });
        }

        const recipients = await User.findAll({ where: { id: recipientIds } });

        for (const recipient of recipients) {
            EmailService.sendShareNotification(recipient, change, req.user);
        }

        res.json({
            success: true,
            message: `Shared with ${recipients.length} user(s)`
        });
    } catch (error) {
        console.error('Share error:', error);
        res.status(500).json({ error: 'Failed to share change' });
    }
});

module.exports = router;
