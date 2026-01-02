// Main Express application
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');

const app = express();
const PORT = process.env.PORT || 4001;

// Middleware
app.use(cors({
    origin: 'http://localhost:3001',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple session simulation (for development)
app.use((req, res, next) => {
    req.session = {};
    next();
});

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/changes', require('./routes/changes'));
app.use('/api/subscriptions', require('./routes/subscriptions'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Serve static files from the React app (Client)
const path = require('path');
const clientBuildPath = path.join(__dirname, '../client/dist');

app.use(express.static(clientBuildPath));

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.get('*', (req, res) => {
    res.sendFile(path.join(clientBuildPath, 'index.html'));
});

// 404 handler (Only reached if static file not found and not an API route - though * catches all)
// In practice, the * route above handles SPA routing, so this might be unreachable for GETs, 
// but keeps it for safety if logic changes.
app.use((req, res, next) => { // Changed to standard middleware signature to avoid conflict
    if (req.method === 'GET') return; // Let react handle GETs
    res.status(404).json({ error: 'Not found' });
});

// Database sync and server start
async function startServer() {
    try {
        // Sync database (creates tables if they don't exist)
        // await sequelize.sync({ alter: true });
        console.log('✅ Database synchronized (Skipped)');

        app.listen(PORT, () => {
            console.log(`
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║     🏛️  Tax Law Tracker API Server                       ║
║                                                          ║
║     Running on: http://localhost:${PORT}                   ║
║     Environment: ${process.env.NODE_ENV || 'development'}                          ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
      `);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

startServer();
