const { sequelize, User, TaxChange } = require('./models');

async function verify() {
    try {
        const userCount = await User.count();
        const changeCount = await TaxChange.count();

        console.log('--- Database Verification ---');
        console.log(`Users count: ${userCount}`);
        console.log(`Tax Changes count: ${changeCount}`);

        if (userCount > 0) {
            const users = await User.findAll({ limit: 3 });
            console.log('Sample Users:', JSON.stringify(users.map(u => ({ id: u.id, email: u.email, isPrivileged: u.isPrivileged })), null, 2));
        }

        if (changeCount > 0) {
            const changes = await TaxChange.findAll({ limit: 1 });
            console.log('Sample Change:', JSON.stringify(changes[0], null, 2));
        }

    } catch (error) {
        console.error('Verification failed:', error);
    } finally {
        await sequelize.close();
    }
}

verify();
