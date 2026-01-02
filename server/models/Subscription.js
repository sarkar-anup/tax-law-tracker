// Subscription model - user alert subscription preferences
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Subscription = sequelize.define('Subscription', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            unique: true,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        liveChanges: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
            comment: 'Get notified when changes go live'
        },
        aboutToGoLive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
            comment: 'Get notified about changes going live within 90 days'
        },
        jurisdictions: {
            type: DataTypes.JSON,
            defaultValue: [],
            comment: 'Array of jurisdiction filters'
        },
        domains: {
            type: DataTypes.JSON,
            defaultValue: [],
            comment: 'Array of domain filters'
        }
    }, {
        tableName: 'subscriptions',
        timestamps: true
    });

    return Subscription;
};
