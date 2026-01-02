// Attachment model - file attachments for tax changes
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Attachment = sequelize.define('Attachment', {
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
        fileName: {
            type: DataTypes.STRING,
            allowNull: false
        },
        filePath: {
            type: DataTypes.STRING,
            allowNull: false
        },
        fileSize: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        mimeType: {
            type: DataTypes.STRING,
            allowNull: true
        }
    }, {
        tableName: 'attachments',
        timestamps: true,
        createdAt: 'uploadedAt',
        updatedAt: false
    });

    return Attachment;
};
