// EntityImpacted model - stores entities affected by a tax change
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const EntityImpacted = sequelize.define('EntityImpacted', {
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
        entityName: {
            type: DataTypes.STRING,
            allowNull: false
        }
    }, {
        tableName: 'entities_impacted',
        timestamps: false
    });

    return EntityImpacted;
};
