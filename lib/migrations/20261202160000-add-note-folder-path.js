'use strict'

module.exports = {
  up: async function (queryInterface, Sequelize) {
    await queryInterface.addColumn('Notes', 'folderPath', {
      type: Sequelize.STRING(255),
      allowNull: false,
      defaultValue: ''
    })
  },

  down: async function (queryInterface) {
    await queryInterface.removeColumn('Notes', 'folderPath')
  }
}
