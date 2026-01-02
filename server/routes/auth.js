// Auth routes - simulates login for development
const express = require('express');
const router = express.Router();
const { User, Subscription } = require('../models');

// POST /api/auth/login - Simulate login with user selection
router.post('/login', async (req, res) => {
    try {
        const { userId, userType } = req.body;

        // Find or get user
        let user = await User.findByPk(userId, {
            include: [{ model: Subscription }]
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Update privileges based on selected user type (simulation)
        if (userType === 'privileged' || userType === 'normal') {
            await user.update({
                isPrivileged: userType === 'privileged',
                lastSyncedAt: new Date()
            });
        }

        res.json({
            success: true,
            user: {
                id: user.id,
                iiqUserId: user.iiqUserId,
                email: user.email,
                name: user.name,
                designation: user.designation,
                slackId: user.slackId,
                avatarUrl: user.avatarUrl,
                isPrivileged: user.isPrivileged,
                subscription: user.Subscription
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
    // For development - just acknowledge logout
    res.json({ success: true, message: 'Logged out successfully' });
});

// GET /api/auth/users - Get all users for login selection
router.get('/users', async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'name', 'email', 'designation', 'avatarUrl', 'isPrivileged'],
            order: [['name', 'ASC']]
        });
        res.json(users);
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

module.exports = router;
