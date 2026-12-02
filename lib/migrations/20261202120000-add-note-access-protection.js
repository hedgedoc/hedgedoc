'use strict'

module.exports = {
  up: async function (queryInterface, Sequelize) {
    await queryInterface.addColumn('Notes', 'accessPasswordHash', {
      type: Sequelize.STRING(255),
      allowNull: true
    })
    await queryInterface.addColumn('Notes', 'shareToken', {
      type: Sequelize.STRING(64),
      allowNull: true
    })
    await queryInterface.addColumn('Notes', 'shareExpiresAt', {
      type: Sequelize.DATE,
      allowNull: true
    })
    await queryInterface.addIndex('Notes', ['shareToken'], {
      name: 'notes_share_token',
      unique: true
    })
  },

  down: async function (queryInterface) {
    await queryInterface.removeIndex('Notes', 'notes_share_token')
    await queryInterface.removeColumn('Notes', 'shareExpiresAt')
    await queryInterface.removeColumn('Notes', 'shareToken')
    await queryInterface.removeColumn('Notes', 'accessPasswordHash')
  }
}
