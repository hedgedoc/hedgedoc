'use strict'

const Sequelize = require('sequelize')

module.exports = function (sequelize, DataTypes) {
  const History = sequelize.define('History', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    viewedAt: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    pinned: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  }, {
    indexes: [
      {
        unique: true,
        fields: ['userId', 'noteId']
      },
      {
        fields: ['userId', 'viewedAt']
      }
    ]
  })

  History.associate = function (models) {
    History.belongsTo(models.User, {
      foreignKey: 'userId',
      constraints: false,
      onDelete: 'CASCADE'
    })
    History.belongsTo(models.Note, {
      foreignKey: 'noteId',
      as: 'note',
      constraints: false,
      onDelete: 'CASCADE'
    })
  }

  return History
}
