// Mention model - tracks users mentioned in changes (appears in their Tracker)
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Mention = sequelize.define('Mention', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        changeId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'tax_changes',
                key: 'id'
            }
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        notified: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            comment: 'Whether email notification was sent'
        }
    }, {
        tableName: 'mentions',
        timestamps: true,
        indexes: [
            {
                unique: true,
                fields: ['change_id', 'user_id']
            }
        ]
    });

    return Mention;
};
