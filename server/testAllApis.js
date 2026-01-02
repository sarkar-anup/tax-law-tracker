const http = require('http');

// Configuration
const HOST = 'localhost';
const PORT = 4001;
const BASE_PATH = '/api';

// Utility to make HTTP requests
function request(method, path, headers = {}, body = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: HOST,
            port: PORT,
            path: BASE_PATH + path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                ...headers
            }
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                let parsedBody = data;
                try {
                    parsedBody = JSON.parse(data);
                } catch (e) {
                    // Keep as string if not JSON
                }
                resolve({
                    statusCode: res.statusCode,
                    headers: res.headers,
                    body: parsedBody
                });
            });
        });

        req.on('error', (e) => reject(e));

        if (body) {
            req.write(JSON.stringify(body));
        }
        req.end();
    });
}

// Test Runner
async function runTests() {
    console.log(`🚀 Starting API Verification on http://${HOST}:${PORT}${BASE_PATH}\n`);

    const results = { passed: 0, failed: 0, failedTests: [] };
    let adminUserId = null;
    let createdChangeId = null;

    async function test(name, method, path, headers = {}, body = null, expectedStatus = 200) {
        process.stdout.write(`Testing [${method}] ${path.padEnd(30)} ... `);
        try {
            const res = await request(method, path, headers, body);
            if (res.statusCode === expectedStatus || (Array.isArray(expectedStatus) && expectedStatus.includes(res.statusCode))) {
                console.log('✅ PASS');
                results.passed++;
                return res.body;
            } else {
                console.log(`❌ FAIL (Status: ${res.statusCode})`);
                if (res.body && res.body.error) console.log(`   Error: ${res.body.error}`);
                results.failed++;
                results.failedTests.push({ name, method, path, statusCode: res.statusCode, error: res.body?.error });
                return null;
            }
        } catch (error) {
            console.log(`❌ ERROR (${error.message})`);
            results.failed++;
            results.failedTests.push({ name, method, path, error: error.message });
            return null;
        }
    }

    // 1. Auth & User Discovery
    console.log('--- Auth & Users ---');
    const authUsers = await test('Get Auth Users', 'GET', '/auth/users');

    if (authUsers && authUsers.length > 0) {
        const admin = authUsers.find(u => u.isPrivileged) || authUsers[0];
        adminUserId = admin.id;
        console.log(`   ℹ️  Using User ID: ${adminUserId} (${admin.name}) for authenticated requests`);
    } else {
        console.error('   ❌ Critical: No users found. Cannot proceed with authenticated tests.');
        process.exit(1);
    }

    const authHeaders = { 'X-User-Id': adminUserId };

    await test('Get All Users', 'GET', '/users', authHeaders);
    await test('Get Support Contacts', 'GET', '/users/support', authHeaders);
    await test('Get Me', 'GET', '/users/me', authHeaders);

    // 2. Changes (Read)
    console.log('\n--- Tax Changes (Read) ---');
    // Stats
    await test('Get Stats (All)', 'GET', '/changes/stats?view=all', authHeaders);

    // Lists
    const allChanges = await test('Get All Changes', 'GET', '/changes?view=all', authHeaders);
    await test('Get My Changes', 'GET', '/changes?view=my', authHeaders);

    let existingChangeId = null;
    if (allChanges && allChanges.changes && allChanges.changes.length > 0) {
        existingChangeId = allChanges.changes[0].id;
        console.log(`   ℹ️  Using Existing Change ID: ${existingChangeId} for details test`);
        await test('Get Change Details', 'GET', `/changes/${existingChangeId}`, authHeaders);
        await test('Get Change History', 'GET', `/changes/${existingChangeId}/history`, authHeaders);
    }

    // 3. Changes (Write)
    console.log('\n--- Tax Changes (Write) ---');
    const newChangeData = {
        title: 'API Test Change ' + Date.now(),
        jurisdiction: 'United States',
        domain: 'Corporate Tax',
        summary: 'Created via automated API test.',
        sourceUrl: 'https://example.com',
        publishedDate: '2026-01-01',
        changeType: 'New Law',
        status: 'Draft',
        lawSection: 'Test Section 101',
        entitiesImpacted: ['Amex Test Entity'],
        reviewerId: adminUserId
    };

    const createdChange = await test('Create Change', 'POST', '/changes', authHeaders, newChangeData, 201);

    if (createdChange && createdChange.change) {
        createdChangeId = createdChange.change.id;
        console.log(`   ℹ️  Created Change ID: ${createdChangeId}`);
        await test('Approve Change', 'POST', `/changes/${createdChangeId}/approve`, authHeaders, {}, 200);

        // Cleanup (optional, but good for repeatability if we had delete)
        // await test('Delete Change', 'DELETE', `/changes/${createdChangeId}`, authHeaders); 
    }

    // 4. Workflow
    console.log('\n--- Workflow & Subscriptions ---');
    await test('Get Review Queue', 'GET', '/changes/review-queue', authHeaders);
    await test('Get Tracker', 'GET', '/changes/tracker', authHeaders);
    await test('Get Subscriptions', 'GET', '/subscriptions', authHeaders);


    // Summary
    console.log('\n' + '='.repeat(40));
    console.log(`Summary: ${results.passed} Passed, ${results.failed} Failed`);
    console.log('='.repeat(40));

    const fs = require('fs');
    fs.writeFileSync('api_results.json', JSON.stringify({
        timestamp: new Date().toISOString(),
        results: results,
        details: 'Check output log for specific failures'
    }, null, 2));
}

runTests();
