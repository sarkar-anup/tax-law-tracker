// Users routes
const express = require('express');
const router = express.Router();
const { User } = require('../models');
const { authMiddleware } = require('../middleware/auth');

// GET /api/users - List all users (for mentions, reviewer selection)
router.get('/', authMiddleware, async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'name', 'email', 'designation', 'avatarUrl'],
            order: [['name', 'ASC']]
        });
        res.json(users);
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// GET /api/users/support - Get support contacts for Help popup
router.get('/support', async (req, res) => {
    try {
        // Return designated support contacts (can be configured)
        const supportContacts = await User.findAll({
            where: { isPrivileged: true },
            attributes: ['id', 'name', 'email', 'designation', 'slackId', 'avatarUrl'],
            limit: 5,
            order: [['name', 'ASC']]
        });

        res.json({
            contacts: supportContacts,
            userGuideUrl: '/user-guide.pdf'
        });
    } catch (error) {
        console.error('Get support contacts error:', error);
        res.status(500).json({ error: 'Failed to fetch support contacts' });
    }
});

// GET /api/users/me - Get current user profile
router.get('/me', authMiddleware, async (req, res) => {
    try {
        res.json(req.user);
    } catch (error) {
        console.error('Get current user error:', error);
        res.status(500).json({ error: 'Failed to fetch user profile' });
    }
});

module.exports = router;
