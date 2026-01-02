// TaxChange model - main entity for tax law change entries
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const TaxChange = sequelize.define('TaxChange', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        changeId: {
            type: DataTypes.STRING,
            unique: true,
            allowNull: false,
            comment: 'Human-readable ID like TL-21'
        },
        title: {
            type: DataTypes.STRING,
            allowNull: false
        },
        jurisdiction: {
            type: DataTypes.STRING,
            allowNull: false
        },
        domain: {
            type: DataTypes.STRING,
            allowNull: false
        },
        area: {
            type: DataTypes.STRING,
            allowNull: true
        },
        lawSection: {
            type: DataTypes.STRING,
            allowNull: true,
            comment: 'Law/Section reference like Section 199A, IRC §951'
        },
        changeType: {
            type: DataTypes.STRING,
            allowNull: false
        },
        summary: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        actionRequired: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        sourceUrl: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                isUrl: true
            }
        },
        publishedDate: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        effectiveDate: {
            type: DataTypes.DATEONLY,
            allowNull: true
        },
        status: {
            type: DataTypes.ENUM(
                'Draft',
                'Under Review',
                'Needs Re-verification',
                'Approved',
                'Live',
                'Rejected'
            ),
            defaultValue: 'Draft'
        },
        createdBy: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        reviewerId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        comments: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    }, {
        tableName: 'tax_changes',
        timestamps: true
    });

    return TaxChange;
};
