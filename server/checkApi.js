const http = require('http');

function get(path, headers = {}) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 4001,
            path: path,
            method: 'GET',
            headers: headers
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                const result = { statusCode: res.statusCode, body: data };
                // Log partial body if too long
                if (result.body.length > 500) result.body = result.body.substring(0, 500) + '...';
                resolve(result);
            });
        });

        req.on('error', (e) => reject(e));
        req.end();
    });
}

async function check() {
    try {
        console.log('Checking /api/health...');
        const health = await get('/api/health');
        console.log('Health:', health);

        console.log('\nChecking /api/auth/users...');
        const users = await get('/api/auth/users');
        console.log('Users:', users);

        // Use first user ID for authenticated request if users found
        let userId = '1';
        try {
            const userList = JSON.parse(users.body);
            if (Array.isArray(userList) && userList.length > 0) {
                userId = userList[0].id;
            }
        } catch (e) { }

        console.log(`\nChecking /api/changes/stats (as User ${userId})...`);
        const stats = await get('/api/changes/stats?view=all', { 'X-User-Id': userId });
        console.log('Stats:', stats);

        console.log(`\nChecking /api/changes (as User ${userId})...`);
        const changes = await get('/api/changes?view=all', { 'X-User-Id': userId });
        console.log('Changes:', changes);

    } catch (error) {
        console.error('Check failed:', error);
    }
}

check();
