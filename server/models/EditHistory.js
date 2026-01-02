// EditHistory model - audit trail for change edits
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const EditHistory = sequelize.define('EditHistory', {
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
        editedBy: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        previousValues: {
            type: DataTypes.JSON,
            allowNull: false,
            comment: 'Snapshot of values before edit'
        },
        newValues: {
            type: DataTypes.JSON,
            allowNull: false,
            comment: 'Snapshot of values after edit'
        },
        editedAt: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        }
    }, {
        tableName: 'edit_history',
        timestamps: false
    });

    return EditHistory;
};
