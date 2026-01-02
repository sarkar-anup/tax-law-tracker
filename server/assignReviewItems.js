const { sequelize, User, TaxChange } = require('./models');

async function assignItems() {
    try {
        console.log('🔄 Setting up Review Queue for Mary Jills...');

        // Find Default Privileged User (Daniel Park - ID 1)
        const reviewer = await User.findByPk(1);
        if (!reviewer) {
            console.error('❌ User Daniel Park (ID 1) not found');
            return;
        }
        console.log(`✅ Found Requestor: ${reviewer.name} (ID: ${reviewer.id})`);

        // Update 5 specific changes to be "Under Review" and assigned to Mary
        // We'll pick changes that she DIDN'T create to be realistic
        const changesToUpdate = await TaxChange.findAll({
            where: {
                createdBy: { [require('sequelize').Op.ne]: reviewer.id }
            },
            limit: 5
        });

        if (changesToUpdate.length === 0) {
            console.log('⚠️ No eligible changes found to assign.');
            return;
        }

        console.log(`📝 Assigning ${changesToUpdate.length} items to Mary...`);

        for (const change of changesToUpdate) {
            await change.update({
                status: 'Under Review',
                reviewerId: reviewer.id
            });
            console.log(`   - Assigned ${change.changeId}: ${change.title}`);
        }

        console.log('\n✅ Review Queue Setup Complete');

    } catch (error) {
        console.error('❌ Setup failed:', error);
    } finally {
        await sequelize.close();
    }
}

assignItems();
