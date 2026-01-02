// Subscriptions routes - Alert subscription management
const express = require('express');
const router = express.Router();
const { Subscription, User } = require('../models');
const { authMiddleware } = require('../middleware/auth');

// GET /api/subscriptions - Get current user's subscription
router.get('/', authMiddleware, async (req, res) => {
    try {
        let subscription = await Subscription.findOne({
            where: { userId: req.user.id }
        });

        // Create default subscription if none exists
        if (!subscription) {
            subscription = await Subscription.create({
                userId: req.user.id,
                liveChanges: true,
                aboutToGoLive: true,
                jurisdictions: [],
                domains: []
            });
        }

        res.json(subscription);
    } catch (error) {
        console.error('Get subscription error:', error);
        res.status(500).json({ error: 'Failed to fetch subscription' });
    }
});

// PUT /api/subscriptions - Update subscription preferences
router.put('/', authMiddleware, async (req, res) => {
    try {
        const { liveChanges, aboutToGoLive, jurisdictions, domains } = req.body;

        let subscription = await Subscription.findOne({
            where: { userId: req.user.id }
        });

        if (!subscription) {
            subscription = await Subscription.create({
                userId: req.user.id,
                liveChanges: liveChanges ?? true,
                aboutToGoLive: aboutToGoLive ?? true,
                jurisdictions: jurisdictions || [],
                domains: domains || []
            });
        } else {
            await subscription.update({
                liveChanges: liveChanges ?? subscription.liveChanges,
                aboutToGoLive: aboutToGoLive ?? subscription.aboutToGoLive,
                jurisdictions: jurisdictions ?? subscription.jurisdictions,
                domains: domains ?? subscription.domains
            });
        }

        res.json({
            success: true,
            subscription
        });
    } catch (error) {
        console.error('Update subscription error:', error);
        res.status(500).json({ error: 'Failed to update subscription' });
    }
});

module.exports = router;
