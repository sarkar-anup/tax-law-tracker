// User model - stores IIQ user data cached on login
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const User = sequelize.define('User', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        iiqUserId: {
            type: DataTypes.STRING,
            unique: true,
            allowNull: true,
            comment: 'SailPoint IIQ User ID'
        },
        email: {
            type: DataTypes.STRING,
            unique: true,
            allowNull: false,
            validate: {
                isEmail: true
            }
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        designation: {
            type: DataTypes.STRING,
            allowNull: true
        },
        slackId: {
            type: DataTypes.STRING,
            allowNull: true
        },
        avatarUrl: {
            type: DataTypes.STRING,
            allowNull: true
        },
        isPrivileged: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            comment: 'Can self-approve changes'
        },
        lastSyncedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            comment: 'Last sync from IIQ'
        }
    }, {
        tableName: 'users',
        timestamps: true
    });

    return User;
};
