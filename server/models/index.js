// Sequelize initialization and model associations
const { Sequelize } = require('sequelize');
const config = require('../config/database');

const sequelize = new Sequelize(config);

// Import models
const User = require('./User')(sequelize);
const TaxChange = require('./TaxChange')(sequelize);
const Mention = require('./Mention')(sequelize);
const EntityImpacted = require('./EntityImpacted')(sequelize);
const EditHistory = require('./EditHistory')(sequelize);
const Subscription = require('./Subscription')(sequelize);
const Attachment = require('./Attachment')(sequelize);

// Define associations
// User -> TaxChanges (as creator)
User.hasMany(TaxChange, { as: 'createdChanges', foreignKey: 'createdBy' });
TaxChange.belongsTo(User, { as: 'creator', foreignKey: 'createdBy' });

// User -> TaxChanges (as reviewer)
User.hasMany(TaxChange, { as: 'assignedReviews', foreignKey: 'reviewerId' });
TaxChange.belongsTo(User, { as: 'reviewer', foreignKey: 'reviewerId' });

// TaxChange -> Mentions
TaxChange.hasMany(Mention, { foreignKey: 'changeId', onDelete: 'CASCADE' });
Mention.belongsTo(TaxChange, { foreignKey: 'changeId' });

// User -> Mentions
User.hasMany(Mention, { foreignKey: 'userId' });
Mention.belongsTo(User, { foreignKey: 'userId' });

// TaxChange -> EntitiesImpacted
TaxChange.hasMany(EntityImpacted, { foreignKey: 'changeId', onDelete: 'CASCADE' });
EntityImpacted.belongsTo(TaxChange, { foreignKey: 'changeId' });

// TaxChange -> EditHistory
TaxChange.hasMany(EditHistory, { foreignKey: 'changeId', onDelete: 'CASCADE' });
EditHistory.belongsTo(TaxChange, { foreignKey: 'changeId' });

// User -> EditHistory
User.hasMany(EditHistory, { foreignKey: 'editedBy' });
EditHistory.belongsTo(User, { as: 'editor', foreignKey: 'editedBy' });

// User -> Subscription (one-to-one)
User.hasOne(Subscription, { foreignKey: 'userId', onDelete: 'CASCADE' });
Subscription.belongsTo(User, { foreignKey: 'userId' });

// TaxChange -> Attachments
TaxChange.hasMany(Attachment, { foreignKey: 'changeId', onDelete: 'CASCADE' });
Attachment.belongsTo(TaxChange, { foreignKey: 'changeId' });

module.exports = {
    sequelize,
    User,
    TaxChange,
    Mention,
    EntityImpacted,
    EditHistory,
    Subscription,
    Attachment
};
