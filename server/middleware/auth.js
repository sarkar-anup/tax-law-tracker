// Authentication middleware - simulates IIQ auth for development
const { User } = require('../models');

const authMiddleware = async (req, res, next) => {
    try {
        // For development: get user from header or session
        const userId = req.headers['x-user-id'] || req.session?.userId;

        if (!userId) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Please login to continue'
            });
        }

        const user = await User.findByPk(userId);

        if (!user) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'User not found'
            });
        }

        // Attach user to request
        req.user = user;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Check if user has reviewer access (assigned to at least one review)
const requireReviewerAccess = async (req, res, next) => {
    try {
        const { TaxChange } = require('../models');

        const hasReviewAssignments = await TaxChange.findOne({
            where: { reviewerId: req.user.id }
        });

        if (!hasReviewAssignments) {
            return res.status(403).json({
                error: 'Forbidden',
                message: 'You do not have access to the review queue'
            });
        }

        next();
    } catch (error) {
        console.error('Reviewer access check error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Check if user can edit a specific change (must be creator)
const requireOwnership = async (req, res, next) => {
    try {
        const { TaxChange } = require('../models');
        const changeId = req.params.id;

        const change = await TaxChange.findByPk(changeId);

        if (!change) {
            return res.status(404).json({ error: 'Change not found' });
        }

        if (change.createdBy !== req.user.id) {
            return res.status(403).json({
                error: 'Forbidden',
                message: 'You can only edit changes you created'
            });
        }

        req.change = change;
        next();
    } catch (error) {
        console.error('Ownership check error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = {
    authMiddleware,
    requireReviewerAccess,
    requireOwnership
};
